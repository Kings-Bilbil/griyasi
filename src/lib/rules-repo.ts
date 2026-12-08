import { prisma } from "@/lib/prisma";

export type RuleColorKey = "clementine" | "terracotta" | "sage" | "oat";

export interface RuleItemDTO {
  id: number;
  categoryId: number;
  content: string;
  sortOrder: number;
}

export interface RuleCategoryDTO {
  id: number;
  name: string;
  shortDesc: string;
  colorKey: RuleColorKey;
  sortOrder: number;
  rules: RuleItemDTO[];
}

export const RULE_COLOR_META: Record<
  RuleColorKey,
  {
    label: string;
    hex: string;
    cardBg: string;
    cardHoverBg: string;
    isDarkSurface: boolean;
  }
> = {
  clementine: {
    label: "Oranye",
    hex: "#E07A1F",
    cardBg: "bg-[#E07A1F]",
    cardHoverBg: "hover:bg-[#d26f17]",
    isDarkSurface: false,
  },
  terracotta: {
    label: "Terakota",
    hex: "#A84F2A",
    cardBg: "bg-[#A84F2A]",
    cardHoverBg: "hover:bg-[#994523]",
    isDarkSurface: true,
  },
  sage: {
    label: "Sage",
    hex: "#A3B18A",
    cardBg: "bg-[#A3B18A]",
    cardHoverBg: "hover:bg-[#94a37b]",
    isDarkSurface: false,
  },
  oat: {
    label: "Oat",
    hex: "#D7C3A1",
    cardBg: "bg-[#D7C3A1]",
    cardHoverBg: "hover:bg-[#cbb590]",
    isDarkSurface: false,
  },
};

export function normalizeRuleColorKey(raw: string | null | undefined): RuleColorKey {
  if (raw === "terracotta" || raw === "sage" || raw === "oat") {
    return raw;
  }
  return "clementine";
}

interface RawCategoryRow {
  id: number;
  name: string;
  short_desc: string;
  color_key: string;
  sort_order: number;
}

interface RawRuleItemRow {
  id: number;
  category_id: number;
  content: string;
  sort_order: number;
}

export async function listRuleCategoriesWithItems(): Promise<RuleCategoryDTO[]> {
  const [cats, items] = await prisma.$transaction([
    prisma.$queryRaw<RawCategoryRow[]>`
      SELECT id, name, short_desc, color_key, sort_order
      FROM rule_categories
      ORDER BY sort_order ASC, id ASC
    `,
    prisma.$queryRaw<RawRuleItemRow[]>`
      SELECT id, category_id, content, sort_order
      FROM rule_items
      ORDER BY sort_order ASC, id ASC
    `,
  ]);

  const itemsByCategory = new Map<number, RuleItemDTO[]>();
  for (const row of items) {
    const categoryId = Number(row.category_id);
    const list = itemsByCategory.get(categoryId) || [];
    list.push({
      id: Number(row.id),
      categoryId,
      content: row.content,
      sortOrder: Number(row.sort_order),
    });
    itemsByCategory.set(categoryId, list);
  }

  return cats.map((cat) => {
    const id = Number(cat.id);
    return {
      id,
      name: cat.name,
      shortDesc: cat.short_desc,
      colorKey: normalizeRuleColorKey(cat.color_key),
      sortOrder: Number(cat.sort_order),
      rules: itemsByCategory.get(id) || [],
    };
  });
}

export async function createRuleCategoryWithItems(input: {
  name: string;
  shortDesc: string;
  colorKey: RuleColorKey;
  rules: string[];
}): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const maxRow = await tx.$queryRaw<{ max_order: number | null }[]>`
      SELECT MAX(sort_order) AS max_order FROM rule_categories
    `;
    const nextOrder = Number(maxRow[0]?.max_order || 0) + 1;

    await tx.$executeRaw`
      INSERT INTO rule_categories (name, short_desc, color_key, sort_order, created_at, updated_at)
      VALUES (${input.name}, ${input.shortDesc}, ${input.colorKey}, ${nextOrder}, NOW(3), NOW(3))
    `;

    const idRow = await tx.$queryRaw<{ id: number }[]>`
      SELECT LAST_INSERT_ID() AS id
    `;
    const categoryId = Number(idRow[0]?.id || 0);

    for (let i = 0; i < input.rules.length; i++) {
      await tx.$executeRaw`
        INSERT INTO rule_items (category_id, content, sort_order)
        VALUES (${categoryId}, ${input.rules[i]}, ${i + 1})
      `;
    }

    return categoryId;
  });
}

export async function updateRuleCategoryWithItems(
  categoryId: number,
  input: {
    name: string;
    shortDesc: string;
    colorKey: RuleColorKey;
    rules: string[];
  }
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      UPDATE rule_categories
      SET name = ${input.name},
          short_desc = ${input.shortDesc},
          color_key = ${input.colorKey},
          updated_at = NOW(3)
      WHERE id = ${categoryId}
    `;

    await tx.$executeRaw`
      DELETE FROM rule_items WHERE category_id = ${categoryId}
    `;

    for (let i = 0; i < input.rules.length; i++) {
      await tx.$executeRaw`
        INSERT INTO rule_items (category_id, content, sort_order)
        VALUES (${categoryId}, ${input.rules[i]}, ${i + 1})
      `;
    }
  });
}

export async function deleteRuleCategoryById(categoryId: number): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      DELETE FROM rule_items WHERE category_id = ${categoryId}
    `;
    await tx.$executeRaw`
      DELETE FROM rule_categories WHERE id = ${categoryId}
    `;
  });
}

export async function reorderRuleCategoriesByIds(ids: number[]): Promise<void> {
  await prisma.$transaction(async (tx) => {
    for (let i = 0; i < ids.length; i++) {
      await tx.$executeRaw`
        UPDATE rule_categories
        SET sort_order = ${i + 1}, updated_at = NOW(3)
        WHERE id = ${ids[i]}
      `;
    }
  });
}

export async function createRuleItemRow(
  categoryId: number,
  content: string
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const maxRow = await tx.$queryRaw<{ max_order: number | null }[]>`
      SELECT MAX(sort_order) AS max_order FROM rule_items WHERE category_id = ${categoryId}
    `;
    const nextOrder = Number(maxRow[0]?.max_order || 0) + 1;

    await tx.$executeRaw`
      INSERT INTO rule_items (category_id, content, sort_order)
      VALUES (${categoryId}, ${content}, ${nextOrder})
    `;
  });
}

export async function updateRuleItemRow(
  ruleId: number,
  content: string
): Promise<void> {
  await prisma.$executeRaw`
    UPDATE rule_items SET content = ${content} WHERE id = ${ruleId}
  `;
}

export async function deleteRuleItemRow(ruleId: number): Promise<void> {
  await prisma.$executeRaw`
    DELETE FROM rule_items WHERE id = ${ruleId}
  `;
}

export async function reorderRuleItemsByIds(
  categoryId: number,
  ids: number[]
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    for (let i = 0; i < ids.length; i++) {
      await tx.$executeRaw`
        UPDATE rule_items
        SET sort_order = ${i + 1}
        WHERE id = ${ids[i]} AND category_id = ${categoryId}
      `;
    }
  });
}

export async function applyRulesChangesTx(input: {
  categoryIds: number[];
  ruleOrders: { categoryId: number; ruleIds: number[] }[];
  inlineEdit?: { ruleId: number; content: string } | null;
}): Promise<void> {
  await prisma.$transaction(async (tx) => {
    if (input.inlineEdit) {
      await tx.$executeRaw`
        UPDATE rule_items SET content = ${input.inlineEdit.content} WHERE id = ${input.inlineEdit.ruleId}
      `;
    }

    for (let i = 0; i < input.categoryIds.length; i++) {
      await tx.$executeRaw`
        UPDATE rule_categories
        SET sort_order = ${i + 1}, updated_at = NOW(3)
        WHERE id = ${input.categoryIds[i]}
      `;
    }

    for (const group of input.ruleOrders) {
      for (let i = 0; i < group.ruleIds.length; i++) {
        await tx.$executeRaw`
          UPDATE rule_items
          SET sort_order = ${i + 1}
          WHERE id = ${group.ruleIds[i]} AND category_id = ${group.categoryId}
        `;
      }
    }
  });
}
