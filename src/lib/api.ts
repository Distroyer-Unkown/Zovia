export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export const ZOVIA_SYNC_EVENT = "zovia:sync";

export function emitZoviaSync() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ZOVIA_SYNC_EVENT));
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(path, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const json = (await res.json()) as ApiResponse<T>;
  if (!res.ok || !json.ok || json.data === undefined) {
    throw new Error(json.error?.message ?? `Request failed (${res.status})`);
  }
  return json.data;
}
