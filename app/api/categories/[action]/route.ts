import { categoryAction } from "@/features/shortcuts-api/categories";

export async function GET(request: Request, ctx: RouteContext<"/api/categories/[action]">) {
  const { action } = await ctx.params;
  return categoryAction(action, request);
}
