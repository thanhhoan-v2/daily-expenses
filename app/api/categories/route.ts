import { listCategories } from "@/features/shortcuts-api/categories";

export function GET() {
  return listCategories();
}
