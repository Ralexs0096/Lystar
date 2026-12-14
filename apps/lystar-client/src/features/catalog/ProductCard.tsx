import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { CatalogProduct, unitCardLabel } from './catalog.data';

interface ProductCardProps {
  cardLabel: string;
  product: CatalogProduct;
  onPress: () => void;
}

export function ProductCard({ cardLabel, product, onPress }: ProductCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-16 flex-row items-center justify-between gap-2 rounded-xl bg-surface-container-lowest p-3.5 shadow-sm active:bg-surface-container"
      onPress={onPress}
    >
      <View className="min-w-0 flex-1">
        <Text
          className="text-headline-sm font-semibold text-on-surface"
          numberOfLines={1}
        >
          {product.name}
        </Text>
        <View className="mt-0.5 flex-row flex-wrap items-center gap-1.5">
          <Text className="text-body-sm text-secondary" numberOfLines={1}>
            {cardLabel} • {unitCardLabel(product.unit)}
          </Text>
          {product.isVariable ? (
            <View className="flex-row items-center gap-0.5 rounded-full bg-amber-subtle px-2 py-0.5">
              <MaterialIcons name="bolt" size={12} color="#b45309" />
              <Text className="text-label-sm font-bold text-amber-text">
                Variable
              </Text>
            </View>
          ) : (
            <Text className="text-body-sm text-secondary/70">Estable</Text>
          )}
        </View>
      </View>

      <View className="flex-row items-center gap-2">
        <View className="items-end">
          <Text className="text-numeric-currency font-bold tracking-[-0.02em] text-on-surface">
            C$ {product.price}
          </Text>
          <Text className="text-body-sm leading-4 text-secondary">
            {product.priceLabel}
          </Text>
        </View>
        <View className="h-7 w-7 items-center justify-center rounded-lg bg-surface-container">
          <MaterialIcons name="chevron-right" size={18} color="#565e74" />
        </View>
      </View>
    </Pressable>
  );
}
