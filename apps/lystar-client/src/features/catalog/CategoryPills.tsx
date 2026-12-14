import { Pressable, ScrollView, Text } from 'react-native';

import {
  CatalogCategoryId,
  CATALOG_CATEGORIES,
  CATALOG_INSIGHT,
} from './catalog.data';

interface CategoryPillsProps {
  selectedId: CatalogCategoryId;
  onSelect: (id: CatalogCategoryId) => void;
}

export function CategoryPills({ selectedId, onSelect }: CategoryPillsProps) {
  const options: { id: CatalogCategoryId; label: string; count: number }[] = [
    { id: 'all', label: 'Todas', count: CATALOG_INSIGHT.total },
    ...CATALOG_CATEGORIES.map((category) => ({
      id: category.id,
      label: category.label,
      count: category.count,
    })),
  ];

  return (
    <ScrollView
      accessibilityLabel="Categorías de inventario"
      contentContainerClassName="flex-row items-center gap-1 px-4 py-0.5"
      horizontal
      showsHorizontalScrollIndicator={false}
    >
      {options.map((option) => {
        const selected = option.id === selectedId;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            className={`h-8 shrink-0 flex-row items-center gap-1 rounded-full px-3.5 shadow-sm active:scale-95 ${
              selected
                ? 'bg-primary-container'
                : 'bg-surface-container-lowest active:bg-surface-container'
            }`}
            onPress={() => onSelect(option.id)}
          >
            <Text
              className={`text-label-md font-semibold ${
                selected ? 'text-on-primary' : 'text-secondary'
              }`}
            >
              {option.label}
            </Text>
            <Text
              className={`text-[11px] font-normal ${
                selected ? 'text-on-primary/90' : 'text-secondary/70'
              }`}
            >
              ({option.count})
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
