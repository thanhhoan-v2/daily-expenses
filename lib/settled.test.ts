import { redirect } from "next/navigation";
import { describe, expect, it } from "vitest";
import { NETWORK_ERROR } from "./result";
import { settled } from "./settled";

function redirectError(): unknown {
  try {
    redirect("/");
  } catch (error) {
    return error;
  }
}

describe("settled", () => {
  it("passes on what the action returned", async () => {
    expect(await settled(Promise.resolve({ error: null }))).toEqual({ error: null });
    expect(await settled(Promise.resolve({ error: "Pick a category." }))).toEqual({ error: "Pick a category." });
    expect(await settled(Promise.resolve({ error: null, category: "x" }))).toEqual({ error: null, category: "x" });
  });

  it("turns a failed request into a form error", async () => {
    expect(await settled(Promise.reject(new TypeError("Failed to fetch")))).toEqual({ error: NETWORK_ERROR });
    expect(await settled(Promise.reject(new Error("An unexpected response was received from the server.")))).toEqual({ error: NETWORK_ERROR });
  });

  it("lets the redirect after a save through", async () => {
    const error = redirectError();
    await expect(settled(Promise.reject(error))).rejects.toBe(error);
  });
});
