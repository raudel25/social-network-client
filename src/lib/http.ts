import { tokenStorage } from "./token";

export const API_URL = import.meta.env.VITE_API_URL.replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    // 0 when the server could not be reached
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Every response of the API is wrapped in this envelope.
interface Envelope<T> {
  ok: boolean;
  message: string;
  data?: T;
}

type Query = Record<string, string | number | undefined>;

interface RequestOptions {
  query?: Query;
  body?: unknown;
  signal?: AbortSignal;
}

let onUnauthorized: (() => void) | undefined;

// Called when a request that carried a token gets a 401: the session expired
// or was revoked.
export function setUnauthorizedHandler(handler: (() => void) | undefined) {
  onUnauthorized = handler;
}

export function buildUrl(path: string, query: Query = {}): string {
  const url = new URL(`${API_URL}/${path}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function request<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  { query, body, signal }: RequestOptions = {},
): Promise<T> {
  const token = tokenStorage.get();
  const headers = new Headers();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), { method, headers, body: payload, signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError("Could not reach the server", 0);
  }

  const envelope = (await response.json().catch(() => null)) as Envelope<T> | null;

  if (!response.ok || !envelope?.ok) {
    if (response.status === 401 && token) onUnauthorized?.();
    throw new ApiError(envelope?.message || `Request failed (${response.status})`, response.status);
  }

  return envelope.data as T;
}

export const http = {
  get: <T>(path: string, query?: Query, signal?: AbortSignal) =>
    request<T>("GET", path, { query, signal }),
  post: <T = void>(path: string, body?: unknown) => request<T>("POST", path, { body }),
  put: <T = void>(path: string, body?: unknown) => request<T>("PUT", path, { body }),
};
