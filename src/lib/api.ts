import Constants from "expo-constants";
import { getItem, removeItem, setItem } from "./storage";

const FALLBACK_API =
  process.env.EXPO_PUBLIC_API_URL ??
  "https://rupkotha-weddings-production.up.railway.app";
export const API_URL =
  (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl ??
  FALLBACK_API;

const TOKEN_KEY = "rupkotha_token";

export async function getToken() {
  return getItem(TOKEN_KEY);
}

export async function setToken(token: string) {
  await setItem(TOKEN_KEY, token);
}

export async function clearToken() {
  await removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** JSON API call with the bearer session token attached. */
export async function api<T = any>(
  path: string,
  options: RequestInit & { anonymous?: boolean } = {}
): Promise<T> {
  const { anonymous, ...init } = options;
  const token = anonymous ? null : await getToken();
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (init.body && !(init.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
  }
  return data as T;
}
