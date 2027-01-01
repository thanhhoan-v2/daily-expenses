import { unstable_rethrow } from "next/navigation";
import { NETWORK_ERROR, type FormState } from "./result";

/** A server action that fails on the way (a server error, an app version that is gone) becomes a form error, so the screen and what was typed stay. */
export async function settled<T extends FormState>(call: Promise<T>): Promise<T | { error: string }> {
  try {
    return await call;
  } catch (error) {
    // A redirect after a save arrives as an error that Next.js must see.
    unstable_rethrow(error);
    return { error: NETWORK_ERROR };
  }
}
