import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, expect, it } from "vitest";
import { ClaudeAdapter } from "../ClaudeAdapter.js";
import { CohereAdapter } from "../CohereAdapter.js";
import { GeminiAdapter } from "../GeminiAdapter.js";
import { OpenAIAdapter } from "../OpenAIAdapter.js";

let server: Server;
let baseURL: string;
let event: (text: string) => string;

beforeAll(async () => {
  // Sends each event in two halves, as a slow network does
  server = createServer(async (_request, response) => {
    response.setHeader("Content-Type", "text/event-stream");
    for (const word of ["Grün ", "ist ", "gut"]) {
      const line = Buffer.from(event(word));
      for (const half of [line.subarray(0, 25), line.subarray(25)]) {
        response.write(half);
        await new Promise(resolve => setTimeout(resolve, 15));
      }
    }
    response.end();
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => server.close());

const sse = (data: object) => `data: ${JSON.stringify(data)}

`;

it.each([
  ["OpenAI", OpenAIAdapter, (content: string) => sse({ choices: [{ delta: { content } }] })],
  ["Claude", ClaudeAdapter, (text: string) => sse({ type: "content_block_delta", delta: { text } })],
  ["Gemini", GeminiAdapter, (text: string) => sse({ candidates: [{ content: { parts: [{ text }] } }] })],
  ["Cohere", CohereAdapter, (text: string) => `${JSON.stringify({ event_type: "text-generation", text })}
`],
])("%s keeps the whole answer when the network cuts it up", async (_name, Adapter, shape) => {
  event = shape;
  const adapter = new Adapter("sk-ant-test-key-0123456789", undefined, { baseURL } as never);
  const pieces: string[] = [];
  const result = await adapter.processStream("hello", undefined, piece => void pieces.push(piece));
  expect(result.content).toBe("Grün ist gut");
  expect(pieces.join("")).toBe("Grün ist gut");
});
