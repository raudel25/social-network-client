import { http, HttpResponse, type JsonBodyType } from "msw";
import { setupServer } from "msw/node";

export const API = "http://api.test";

export const server = setupServer();

// The envelope of every answer of the API.
export const ok = (data?: JsonBodyType) => HttpResponse.json({ ok: true, message: "", data });

export const fail = (status: number, message: string) =>
  HttpResponse.json({ ok: false, message }, { status });

export { http, HttpResponse };
