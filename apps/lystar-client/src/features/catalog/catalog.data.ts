import { MaterialIcons } from '@expo/vector-icons';

export type CatalogCategoryId =
  | 'all'
  | 'carnes'
  | 'granos'
  | 'verduras'
  | 'lacteos'
  | 'despensa'
  | 'aseo';

export type ProductUnitId = 'lb' | 'kg' | 'unidad' | 'litro';

export interface CatalogCategory {
  id: Exclude<CatalogCategoryId, 'all'>;
  /** Label of the filter pill. */
  label: string;
  /** Label printed on the product card. */
  cardLabel: string;
  /** Label used inside the edit sheet's category grid. */
  formLabel: string;
  count: number;
  icon: keyof typeof MaterialIcons.glyphMap;
}

export interface CatalogProduct {
  id: string;
  name: string;
  categoryId: Exclude<CatalogCategoryId, 'all'>;
  unit: ProductUnitId;
  /** Formatted without the currency symbol, e.g. "7.50". */
  price: string;
  priceLabel: string;
  isVariable: boolean;
}

export interface ProductDraft {
  name: string;
  categoryId: Exclude<CatalogCategoryId, 'all'>;
  unit: ProductUnitId;
  price: string;
  isVariable: boolean;
}

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    id: 'carnes',
    label: 'Carnes y Aves',
    cardLabel: 'Carnes',
    formLabel: 'Carnes',
    count: 24,
    icon: 'restaurant',
  },
  {
    id: 'granos',
    label: 'Granos Básicos',
    cardLabel: 'Granos Básicos',
    formLabel: 'Granos',
    count: 18,
    icon: 'grain',
  },
  {
    id: 'verduras',
    label: 'Verduras y Frutas',
    cardLabel: 'Verduras',
    formLabel: 'Verduras',
    count: 35,
    icon: 'eco',
  },
  {
    id: 'lacteos',
    label: 'Lácteos y Huevos',
    cardLabel: 'Lácteos',
    formLabel: 'Lácteos',
    count: 16,
    icon: 'local-drink',
  },
  {
    id: 'despensa',
    label: 'Despensa y Condimentos',
    cardLabel: 'Abarrotes',
    formLabel: 'Abarrotes',
    count: 28,
    icon: 'shopping-basket',
  },
  {
    id: 'aseo',
    label: 'Aseo y Hogar',
    cardLabel: 'Hogar',
    formLabel: 'Hogar',
    count: 21,
    icon: 'cleaning-services',
  },
];

export const PRODUCT_UNITS: {
  id: ProductUnitId;
  label: string;
  /** How the unit reads on a product card, e.g. "1 lb". */
  cardLabel: string;
}[] = [
  { id: 'lb', label: 'lb (libra)', cardLabel: '1 lb' },
  { id: 'kg', label: 'kg (kilo)', cardLabel: '1 kg' },
  { id: 'unidad', label: 'unidad', cardLabel: '1 unidad' },
  { id: 'litro', label: 'litro', cardLabel: '1 L' },
];

export const CATALOG_INSIGHT = {
  total: 142,
  variableCount: 12,
};

/**
 * Sample rows of the Stitch mockup. Counts on the category pills come from
 * the mockup (the full inventory) while only a handful of rows are seeded.
 */
export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'pechuga-pollo',
    name: 'Pechuga de Pollo fresca',
    categoryId: 'carnes',
    unit: 'lb',
    price: '7.50',
    priceLabel: 'Último precio',
    isVariable: true,
  },
  {
    id: 'arroz-grano-largo',
    name: 'Arroz Grano Largo 80/20',
    categoryId: 'granos',
    unit: 'lb',
    price: '4.50',
    priceLabel: 'Ref. base',
    isVariable: false,
  },
  {
    id: 'frijoles-rojos',
    name: 'Frijoles Rojos de Seda',
    categoryId: 'granos',
    unit: 'lb',
    price: '5.20',
    priceLabel: 'Último precio',
    // The mockup card ships without the "Variable" badge, so it stays stable
    // even though its edit callback says otherwise.
    isVariable: false,
  },
  {
    id: 'aceite-vegetal',
    name: 'Aceite Vegetal Puro',
    categoryId: 'despensa',
    unit: 'litro',
    price: '38.00',
    priceLabel: 'Ref. base',
    isVariable: false,
  },
  {
    id: 'tomate-cocina',
    name: 'Tomate de cocina',
    categoryId: 'verduras',
    unit: 'lb',
    price: '4.20',
    priceLabel: 'Último precio',
    isVariable: true,
  },
  {
    id: 'leche-entera',
    name: 'Leche entera fluida',
    categoryId: 'lacteos',
    unit: 'litro',
    price: '9.80',
    priceLabel: 'Ref. base',
    isVariable: false,
  },
];

export function unitCardLabel(unit: ProductUnitId): string {
  return PRODUCT_UNITS.find((entry) => entry.id === unit)?.cardLabel ?? unit;
}
