/** Outcome of a service call, shared by server actions (UI) and the Shortcuts API. */
export type Fail = { ok: false; error: string; status: 400 | 404 | 409 | 500 };
export type Result<T> = { ok: true; data: T } | Fail;

export const ok = <T>(data: T): Result<T> => ({ ok: true, data });
export const fail = (error: string, status: Fail["status"] = 400): Fail => ({ ok: false, error, status });

export type FormState = { error: string | null };

export const NETWORK_ERROR = "Couldn't save. Check your connection and try again.";
