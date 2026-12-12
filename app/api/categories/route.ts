import { listCategories } from "@/features/shortcuts-api/categories";

export function GET(request: Request) {
  return listCategories(request);
}
