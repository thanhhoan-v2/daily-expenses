/** Null switches the balance off. */
export type BalanceChange = { kind: "set"; balance: number | null } | { kind: "add"; amount: number };
