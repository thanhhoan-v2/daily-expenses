import type { IconKey } from "./icons";

export type Category = {
  id: string;
  name: string;
  icon: IconKey;
  archived: boolean;
  monthlyBudget: number | null;
};
