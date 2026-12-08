import { getCachedRuleCategories } from "@/lib/cms-cache";
import PeraturanManager from "./PeraturanManager";

export default async function AdminPeraturanPage() {
  const categories = await getCachedRuleCategories();

  return <PeraturanManager initialCategories={categories} />;
}
