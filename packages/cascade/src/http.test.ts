import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { Readable } from "node:stream";
import axios from "axios";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import http, { byLine, isHttpError, type HttpError } from "./http.js";

let server: Server;
let base: string;
/** Nobody listens there */
let closed: string;

beforeAll(async () => {
  server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    const { pathname, search } = new URL(request.url!, "http://x");
    if (pathname === "/v1/echo") {
      response.setHeader("X-Name", "value");
      const { authorization, "content-type": type } = request.headers;
      return response.end(JSON.stringify({ method: request.method, body, authorization, type, search }));
    }
    if (pathname === "/v1/text") return response.end("not json");
    if (pathname === "/v1/empty") return response.writeHead(204).end();
    if (pathname === "/v1/slow") return void setTimeout(() => response.end("{}"), 1000);
    if (pathname === "/v1/stream") {
      response.write("data: 1\n");
      return void setTimeout(() => response.end("data: 2\n"), 150);
    }
    response.writeHead(pathname === "/v1/limited" ? 429 : 503, { "Retry-After": "7" });
    response.end(JSON.stringify({ error: { message: "no" } }));
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`;
  const other = createServer();
  await new Promise<void>(resolve => other.listen(0, "127.0.0.1", resolve));
  closed = `http://127.0.0.1:${(other.address() as AddressInfo).port}`;
  await new Promise(resolve => other.close(resolve));
});
afterAll(() => {
  server.closeAllConnections();
  server.close();
});

// The adapters were written for axios. What they read has to be the same from either.
describe.each([
  ["our own client", http.create, isHttpError],
  ["axios", axios.create as unknown as typeof http.create, axios.isAxiosError as typeof isHttpError],
])("%s", (_name, create, isError) => {
  const client = (timeout = 5000) =>
    create({ baseURL: base, timeout, headers: { Authorization: "Bearer k", "Content-Type": "application/json" } });
  const errorOf = async (request: Promise<unknown>): Promise<HttpError> => {
    const error = await request.then(
      () => expect.unreachable(),
      e => e
    );
    expect(isError(error)).toBe(true);
    return error;
  };

  it("sends and reads JSON", async () => {
    const { data, status, headers } = await client().post("/echo", { a: "ü" });
    expect(data).toMatchObject({ method: "POST", authorization: "Bearer k", type: "application/json" });
    expect(JSON.parse(data.body)).toEqual({ a: "ü" });
    expect([status, headers["x-name"]]).toEqual([200, "value"]);
  });

  it("puts parameters into the address, and leaves a full address alone", async () => {
    expect((await client().get("/echo", { params: { q: "a b&c", n: 2 } })).data.search).toMatch(/q=a(\+|%20)b%26c&n=2/);
    expect((await client().get(`${base}/echo`)).data.method).toBe("GET");
  });

  it("gives text that is not JSON, and an empty answer, as they are", async () => {
    expect((await client().get("/text")).data).toBe("not json");
    expect((await client().get("/empty")).data).toBe("");
  });

  it("says what a server refused", async () => {
    const limited = await errorOf(client().post("/limited", {}));
    expect(limited.response).toMatchObject({ status: 429, data: { error: { message: "no" } } });
    expect(limited.response?.headers["retry-after"]).toBe("7");
    expect(limited.message).toBe("Request failed with status code 429");
    expect(limited.config).toMatchObject({ url: "/limited", method: expect.stringMatching(/post/i) });
    expect([limited.code, (await errorOf(client().get("/broken"))).code]).toEqual(["ERR_BAD_REQUEST", "ERR_BAD_RESPONSE"]);
  });

  it("says that time ran out", async () => {
    const error = await errorOf(client(50).get("/slow"));
    expect([error.code, error.message]).toEqual(["ECONNABORTED", "timeout of 50ms exceeded"]);
    expect(error.response).toBeUndefined();
  });

  it("says that nobody listens", async () => {
    expect((await errorOf(create({ baseURL: closed, timeout: 1000 }).get("/"))).code).toBe("ECONNREFUSED");
  });

  it("can be cancelled", async () => {
    const stop = new AbortController();
    setTimeout(() => stop.abort(), 20);
    expect((await errorOf(client().get("/slow", { signal: stop.signal }))).code).toBe("ERR_CANCELED");
  });

  it("streams", async () => {
    const { data } = await client().post<Readable>("/stream", {}, { responseType: "stream" });
    let text = "";
    for await (const chunk of data) text += chunk;
    expect(text).toBe("data: 1\ndata: 2\n");
  });

  it("follows changes to its defaults", async () => {
    const it = client();
    it.defaults.baseURL = closed;
    Object.assign(it.defaults.headers.common, { Authorization: "Bearer new" });
    expect((await errorOf(it.get("/echo"))).code).toBe("ECONNREFUSED");
    it.defaults.baseURL = base;
    expect((await it.get("/echo")).data.authorization).toBeDefined();
  });
});

it("does not cut off a long stream that has begun, which axios does", async () => {
  const { data } = await http.create({ baseURL: base, timeout: 100 }).post<Readable>("/stream", {}, { responseType: "stream" });
  let text = "";
  for await (const chunk of data) text += chunk;
  expect(text).toBe("data: 1\ndata: 2\n");
});

it("joins lines that the network has cut, also inside a letter", async () => {
  const bytes = Buffer.from("data: grün\n\ndata: 2\nlast");
  for (let cut = 1; cut < bytes.length; cut++) {
    const pieces: string[] = [];
    for await (const piece of byLine(Readable.from([bytes.subarray(0, cut), bytes.subarray(cut)]))) {
      pieces.push(String(piece));
    }
    expect(pieces.join("")).toBe(bytes.toString());
    expect(pieces.slice(0, -1).every(piece => piece.endsWith("\n"))).toBe(true);
  }
});
