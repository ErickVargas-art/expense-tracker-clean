import { InvalidCategoryError } from './errors.js';

/** The 5 expense categories of this system. */
export const CATEGORIES = {
  alimentacion: 'Alimentación',
  transporte: 'Transporte',
  vivienda: 'Vivienda y servicios',
  educacion: 'Educación',
  ocio: 'Ocio y entretenimiento',
} as const;

export type Category = keyof typeof CATEGORIES;

export const CATEGORY_CODES = Object.keys(CATEGORIES) as Category[];

export function isCategory(value: string): value is Category {
  return Object.hasOwn(CATEGORIES, value);
}

/** Rule: the category must be one of the 5 categories of the system. */
export function parseCategory(value: string): Category {
  const code = value.trim().toLowerCase();
  if (!isCategory(code)) {
    throw new InvalidCategoryError(
      `La categoría "${value}" no existe. Categorías válidas: ${CATEGORY_CODES.join(', ')}.`,
    );
  }
  return code;
}

export function categoryLabel(category: Category): string {
  return CATEGORIES[category];
}
