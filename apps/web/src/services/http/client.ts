import type { Problem } from "@plusmcq/contracts";

/** Error thrown for any non-2xx response; carries the RFC 9457 problem body from NestJS. */
export class ApiError extends Error {
  constructor(public readonly problem: Problem) {
    super(problem.detail ?? problem.title);
  }
}

export interface HttpClientOptions {
  baseUrl: string;
  /** Returns the bearer token for the current request (cookie on the server, memory on the client). */
  token?: () => Promise<string | undefined> | string | undefined;
}

export function createHttpClient({ baseUrl, token }: HttpClientOptions) {
  async function request<T>(method: string, path: string, body?: unknown, query?: Record<string, unknown>): Promise<T> {
    const url = new URL(path.replace(/^\//, ""), baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, Array.isArray(value) ? value.join(",") : String(value));
    }
    const bearer = await token?.();
    const res = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    if (!res.ok) {
      const problem = (await res.json().catch(() => ({ type: "about:blank", title: res.statusText, status: res.status }))) as Problem;
      throw new ApiError(problem);
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  }
  return {
    get: <T,>(path: string, query?: Record<string, unknown>) => request<T>("GET", path, undefined, query),
    post: <T,>(path: string, body?: unknown) => request<T>("POST", path, body),
    patch: <T,>(path: string, body?: unknown) => request<T>("PATCH", path, body),
    put: <T,>(path: string, body?: unknown) => request<T>("PUT", path, body),
    del: <T,>(path: string) => request<T>("DELETE", path),
  };
}
