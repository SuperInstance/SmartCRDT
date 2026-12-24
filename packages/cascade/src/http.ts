/**
 * A small HTTP client on Node's own `fetch`: JSON in and out, a base address, a time limit, and
 * errors that say what happened. Its errors have the shape that axios gives them, so what reads
 * `error.response.status` or `error.code` takes either.
 */

import { Readable, Transform } from "node:stream";
import { StringDecoder } from "node:string_decoder";

export interface HttpRequestConfig {
  baseURL?: string;
  url?: string;
  method?: string;
  /** Milliseconds until the answer has arrived (for a stream: has begun). 0 or none: no limit */
  timeout?: number;
  headers?: Record<string, unknown>;
  params?: Record<string, string | number | boolean | undefined>;
  responseType?: "json" | "stream";
  signal?: AbortSignal;
  data?: unknown;
}

export interface HttpResponse<T = unknown> {
  data: T;
  status: number;
  statusText: string;
  /** Names in lower case */
  headers: Record<string, string>;
  config: HttpRequestConfig;
}

export interface HttpError<T = unknown> extends Error {
  isAxiosError: boolean;
  /** ECONNREFUSED, ENOTFOUND, ECONNABORTED (out of time), ERR_BAD_REQUEST (4xx), ERR_BAD_RESPONSE (5xx) … */
  code?: string;
  config?: HttpRequestConfig;
  /** What the server said, if it answered */
  response?: HttpResponse<T>;
  request?: unknown;
}

export interface HttpClient {
  defaults: {
    baseURL?: string;
    timeout?: number;
    headers: { common: Record<string, unknown> };
  };
  get<T = unknown>(url: string, config?: HttpRequestConfig): Promise<HttpResponse<T>>;
  post<T = unknown>(url: string, data?: unknown, config?: HttpRequestConfig): Promise<HttpResponse<T>>;
}

function fail(
  message: string,
  code: string,
  config: HttpRequestConfig,
  more: { response?: HttpResponse; cause?: unknown } = {}
): HttpError {
  return Object.assign(new Error(message, { cause: more.cause }), {
    name: "HttpError",
    isAxiosError: true,
    code,
    config,
    ...(more.response && { response: more.response }),
  });
}

/**
 * The same stream in pieces that end where a line ends. A network cuts it anywhere, also inside a
 * line or a letter, and what reads line by line would lose what is cut.
 */
export function byLine(source: Readable): Readable {
  const decoder = new StringDecoder("utf8");
  let rest = "";
  const lines = new Transform({
    transform(chunk, _encoding, done) {
      rest += decoder.write(chunk);
      const end = rest.lastIndexOf("\n") + 1;
      const whole = rest.slice(0, end);
      rest = rest.slice(end);
      done(null, whole || undefined);
    },
    flush(done) {
      done(null, rest + decoder.end() || undefined);
    },
  });
  source.on("error", error => lines.destroy(error));
  return source.pipe(lines);
}

/** As text if it is not JSON */
function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function address({ baseURL, url = "", params }: HttpRequestConfig): string {
  const full =
    /^[a-z][a-z\d+.-]*:\/\//i.test(url) || !baseURL
      ? url
      : url
        ? `${baseURL.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`
        : baseURL;
  const query = Object.entries(params ?? {})
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value!)}`)
    .join("&");
  return query ? `${full}${full.includes("?") ? "&" : "?"}${query}` : full;
}

async function request<T>(config: HttpRequestConfig): Promise<HttpResponse<T>> {
  const { method = "GET", timeout, signal, data, responseType } = config;
  const headers = new Headers({ accept: "application/json, text/plain, */*" });
  for (const [name, value] of Object.entries(config.headers ?? {})) {
    if (value !== undefined && value !== null) headers.set(name, String(value));
  }
  const text = typeof data === "string" || data === undefined ? data : JSON.stringify(data);
  if (text !== undefined && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const stop = new AbortController();
  const cancel = () => stop.abort();
  let late = false;
  const timer = timeout
    ? setTimeout(() => {
        late = true;
        stop.abort();
      }, timeout)
    : undefined;
  if (signal?.aborted) cancel();
  signal?.addEventListener("abort", cancel, { once: true });

  try {
    const answer = await fetch(address(config), { method, headers, body: text, signal: stop.signal });
    const good = answer.ok;
    const response = {
      data: (good && responseType === "stream"
          ? answer.body
            ? Readable.fromWeb(answer.body as Parameters<typeof Readable.fromWeb>[0])
            : Readable.from([])
          : parse(await answer.text())) as T,
      status: answer.status,
      statusText: answer.statusText,
      headers: Object.fromEntries(answer.headers),
      config,
    };
    if (!good) {
      throw fail(
        `Request failed with status code ${answer.status}`,
        answer.status < 500 ? "ERR_BAD_REQUEST" : "ERR_BAD_RESPONSE",
        config,
        { response }
      );
    }
    return response;
  } catch (error) {
    if (isHttpError(error)) throw error;
    if (late) throw fail(`timeout of ${timeout}ms exceeded`, "ECONNABORTED", config, { cause: error });
    if (signal?.aborted) throw fail("canceled", "ERR_CANCELED", config, { cause: error });
    // `fetch` says only "fetch failed"; the reason is the cause, or for several addresses in its list
    const cause = (error as { cause?: { code?: string; message?: string; errors?: { code?: string; message: string }[] } }).cause;
    const reason = cause?.errors?.[0] ?? cause;
    throw fail(reason?.message || (error as Error).message, cause?.code ?? reason?.code ?? "ERR_NETWORK", config, {
      cause: error,
    });
  } finally {
    clearTimeout(timer);
    // A stream goes on after this, and has to stop when its reader gives up
    if (responseType !== "stream") signal?.removeEventListener("abort", cancel);
  }
}

export function isHttpError(error: unknown): error is HttpError {
  return (error as HttpError | undefined)?.isAxiosError === true;
}

function create(config: Pick<HttpRequestConfig, "baseURL" | "timeout" | "headers"> = {}): HttpClient {
  // Changing `defaults` changes later requests
  const defaults: HttpClient["defaults"] = {
    baseURL: config.baseURL,
    timeout: config.timeout,
    headers: { common: { ...config.headers } },
  };
  const send = <T>(more: HttpRequestConfig) =>
    request<T>({
      baseURL: defaults.baseURL,
      timeout: defaults.timeout,
      ...more,
      headers: { ...defaults.headers.common, ...more.headers },
    });
  return {
    defaults,
    get: (url, more) => send({ ...more, method: "GET", url }),
    post: (url, data, more) => send({ ...more, method: "POST", url, data }),
  };
}

const { get, post } = create();
export default { create, get, post, isHttpError };
