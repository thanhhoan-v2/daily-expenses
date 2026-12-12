import { listExpenses } from "@/features/shortcuts-api/expenses";

export function GET(request: Request) {
  return listExpenses(request);
}
