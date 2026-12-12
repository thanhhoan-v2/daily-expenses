import { expenseAction } from "@/features/shortcuts-api/expenses";

export async function GET(request: Request, ctx: RouteContext<"/api/expenses/[action]">) {
  const { action } = await ctx.params;
  return expenseAction(action, request);
}
