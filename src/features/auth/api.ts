import { http } from "@/lib/http";
import type { Credentials, Registration, Session } from "./types";

export const authApi = {
  login: (credentials: Credentials) => http.post<Session>("auth/login", credentials),
  register: (registration: Registration) => http.post<Session>("auth/register", registration),
  renew: () => http.post<Session>("auth/renew"),
};
