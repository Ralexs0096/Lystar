import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StatusBar, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CATALOG_CATEGORIES,
  CATALOG_INSIGHT,
  CATALOG_PRODUCTS,
  CatalogCategoryId,
  CatalogHeader,
  CatalogProduct,
  CategoryPills,
  InsightBanner,
  ProductCard,
  ProductDraft,
  ProductEditSheet,
  SearchBar,
} from '../src/features/catalog';

const HEADER_HEIGHT = 64;

export default function CatalogScreen() {
  const { top } = useSafeAreaInsets();
  const [products, setProducts] = useState<CatalogProduct[]>(CATALOG_PRODUCTS);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<CatalogCategoryId>('all');
  const [sheetMode, setSheetMode] = useState<'edit' | 'create'>('edit');
  const [activeProduct, setActiveProduct] = useState<CatalogProduct | null>(
    null,
  );
  const [sheetVisible, setSheetVisible] = useState(false);

  const visibleProducts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.categoryId === selectedCategory;
      if (!matchesCategory) return false;
      if (!needle) return true;
      const category = CATALOG_CATEGORIES.find(
        (entry) => entry.id === product.categoryId,
      );
      return (
        product.name.toLowerCase().includes(needle) ||
        (category?.label.toLowerCase().includes(needle) ?? false)
      );
    });
  }, [products, query, selectedCategory]);

  function openEdit(product: CatalogProduct) {
    setSheetMode('edit');
    setActiveProduct(product);
    setSheetVisible(true);
  }

  function openCreate() {
    setSheetMode('create');
    setActiveProduct(null);
    setSheetVisible(true);
  }

  function saveDraft(draft: ProductDraft) {
    const price = normalizePrice(draft.price);
    const priceLabel = draft.isVariable ? 'Último precio' : 'Ref. base';

    if (sheetMode === 'edit' && activeProduct) {
      setProducts((current) =>
        current.map((product) =>
          product.id === activeProduct.id
            ? { ...product, ...draft, price, priceLabel }
            : product,
        ),
      );
    } else {
      setProducts((current) => [
        {
          id: `product-${Date.now()}`,
          ...draft,
          price,
          priceLabel,
        },
        ...current,
      ]);
    }
    setSheetVisible(false);
  }

  function archiveProduct(product: CatalogProduct) {
    setProducts((current) =>
      current.filter((entry) => entry.id !== product.id),
    );
    setSheetVisible(false);
  }

  function categoryCardLabel(categoryId: CatalogProduct['categoryId']) {
    return (
      CATALOG_CATEGORIES.find((entry) => entry.id === categoryId)?.cardLabel ??
      ''
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="dark-content" />

      <CatalogHeader
        onCreate={openCreate}
        onBack={() => router.back()}
        title="Catálogo / Inventario"
      />

      <View style={{ paddingTop: top + HEADER_HEIGHT }}>
        <View className="pb-3 pt-2">
          <View className="px-4">
            <SearchBar onChangeText={setQuery} value={query} />
          </View>
          <View className="mt-2">
            <CategoryPills
              onSelect={setSelectedCategory}
              selectedId={selectedCategory}
            />
          </View>
        </View>

        <FlatList
          contentContainerClassName="gap-1 px-4 pb-10"
          data={visibleProducts}
          keyExtractor={(product) => product.id}
          ListEmptyComponent={
            <View className="items-center gap-1 rounded-xl bg-surface-container-lowest p-6 shadow-sm">
              <Text className="text-body-md font-semibold text-on-surface">
                Sin resultados en el catálogo
              </Text>
              <Text className="text-body-sm text-secondary">
                Ajusta la búsqueda o prueba otra categoría.
              </Text>
            </View>
          }
          ListHeaderComponent={
            <View className="mb-3">
              <InsightBanner
                total={CATALOG_INSIGHT.total}
                variableCount={CATALOG_INSIGHT.variableCount}
              />
            </View>
          }
          renderItem={({ item }) => (
            <ProductCard
              cardLabel={categoryCardLabel(item.categoryId)}
              onPress={() => openEdit(item)}
              product={item}
            />
          )}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <ProductEditSheet
        mode={sheetMode}
        onArchive={archiveProduct}
        onClose={() => setSheetVisible(false)}
        onSave={saveDraft}
        product={activeProduct}
        visible={sheetVisible}
      />
    </View>
  );
}

function normalizePrice(value: string): string {
  const parsed = Number.parseFloat(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed.toFixed(2) : '0.00';
}
