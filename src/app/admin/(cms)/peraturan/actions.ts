"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CMS_TAGS } from "@/lib/cms-cache";
import { getAdminSession } from "@/lib/auth";
import {
  reorderIdsSchema,
  ruleCategorySchema,
  ruleItemSchema,
  saveRulesChangesSchema,
} from "@/lib/validations/cms";
import {
  applyRulesChangesTx,
  createRuleCategoryWithItems,
  createRuleItemRow,
  deleteRuleCategoryById,
  deleteRuleItemRow,
  reorderRuleCategoriesByIds,
  reorderRuleItemsByIds,
  updateRuleCategoryWithItems,
  updateRuleItemRow,
} from "@/lib/rules-repo";

function refreshRulesCache() {
  updateTag(CMS_TAGS.rules);
  updateTag(CMS_TAGS.publicHome);
  revalidatePath("/");
  revalidatePath("/admin/peraturan");
}

export async function saveRuleCategory(
  categoryId: number | null,
  input: unknown
) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (
    categoryId !== null &&
    (!Number.isInteger(categoryId) || categoryId <= 0)
  ) {
    return { error: "ID kategori tidak valid." };
  }

  const parsed = ruleCategorySchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data kategori tidak valid.",
    };
  }

  try {
    if (categoryId) {
      await updateRuleCategoryWithItems(categoryId, parsed.data);
    } else {
      await createRuleCategoryWithItems(parsed.data);
    }
    refreshRulesCache();
    return { success: true };
  } catch (error) {
    console.error("saveRuleCategory error:", error);
    return { error: "Gagal menyimpan kategori peraturan." };
  }
}

export async function deleteRuleCategory(categoryId: number) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: "ID kategori tidak valid." };
  }

  try {
    await deleteRuleCategoryById(categoryId);
    refreshRulesCache();
    return { success: true };
  } catch (error) {
    console.error("deleteRuleCategory error:", error);
    return { error: "Gagal menghapus kategori peraturan." };
  }
}

export async function reorderRuleCategories(ids: number[]) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  const parsed = reorderIdsSchema.safeParse(ids);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Urutan kategori tidak valid.",
    };
  }

  try {
    await reorderRuleCategoriesByIds(parsed.data);
    refreshRulesCache();
    return { success: true };
  } catch (error) {
    console.error("reorderRuleCategories error:", error);
    return { error: "Gagal menyimpan urutan kategori." };
  }
}

export async function addRuleItem(categoryId: number, content: string) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: "ID kategori tidak valid." };
  }

  const parsed = ruleItemSchema.safeParse({ content });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Aturan tidak valid." };
  }

  try {
    await createRuleItemRow(categoryId, parsed.data.content);
    refreshRulesCache();
    return { success: true };
  } catch (error) {
    console.error("addRuleItem error:", error);
    return { error: "Gagal menambah aturan baru." };
  }
}

export async function updateRuleItem(ruleId: number, content: string) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (!Number.isInteger(ruleId) || ruleId <= 0) {
    return { error: "ID aturan tidak valid." };
  }

  const parsed = ruleItemSchema.safeParse({ content });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Aturan tidak valid." };
  }

  try {
    await updateRuleItemRow(ruleId, parsed.data.content);
    refreshRulesCache();
    return { success: true };
  } catch (error) {
    console.error("updateRuleItem error:", error);
    return { error: "Gagal memperbarui aturan." };
  }
}

export async function deleteRuleItem(ruleId: number) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (!Number.isInteger(ruleId) || ruleId <= 0) {
    return { error: "ID aturan tidak valid." };
  }

  try {
    await deleteRuleItemRow(ruleId);
    refreshRulesCache();
    return { success: true };
  } catch (error) {
    console.error("deleteRuleItem error:", error);
    return { error: "Gagal menghapus aturan." };
  }
}

export async function reorderRuleItems(categoryId: number, ids: number[]) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: "ID kategori tidak valid." };
  }

  const parsed = reorderIdsSchema.safeParse(ids);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Urutan aturan tidak valid.",
    };
  }

  try {
    await reorderRuleItemsByIds(categoryId, parsed.data);
    refreshRulesCache();
    return { success: true };
  } catch (error) {
    console.error("reorderRuleItems error:", error);
    return { error: "Gagal menyimpan urutan aturan." };
  }
}

export async function saveRulesChanges(input: unknown) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  const parsed = saveRulesChangesSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ||
        "Format perubahan peraturan tidak valid.",
    };
  }

  try {
    await applyRulesChangesTx(parsed.data);
    refreshRulesCache();
    return { success: true };
  } catch (error) {
    console.error("saveRulesChanges error:", error);
    return { error: "Gagal menyimpan perubahan peraturan." };
  }
}
