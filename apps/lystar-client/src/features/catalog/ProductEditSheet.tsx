import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CatalogCategory,
  CatalogProduct,
  CATALOG_CATEGORIES,
  PRODUCT_UNITS,
  ProductDraft,
  ProductUnitId,
} from './catalog.data';

const FORM_MAX_HEIGHT = Dimensions.get('window').height * 0.68;

interface ProductEditSheetProps {
  visible: boolean;
  mode: 'edit' | 'create';
  product: CatalogProduct | null;
  onClose: () => void;
  onSave: (draft: ProductDraft) => void;
  onArchive: (product: CatalogProduct) => void;
}

export function ProductEditSheet({
  visible,
  mode,
  product,
  onClose,
  onSave,
  onArchive,
}: ProductEditSheetProps) {
  const { bottom } = useSafeAreaInsets();
  const [draft, setDraft] = useState<ProductDraft>({
    name: '',
    categoryId: 'carnes',
    unit: 'lb',
    price: '',
    isVariable: false,
  });
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setFocusedField(null);
    setDraft({
      name: product?.name ?? '',
      categoryId: product?.categoryId ?? 'carnes',
      unit: product?.unit ?? 'lb',
      price: product?.price ?? '',
      isVariable: product?.isVariable ?? false,
    });
  }, [visible, product]);

  const categoryRows = useMemo(() => {
    const rows: CatalogCategory[][] = [];
    for (let index = 0; index < CATALOG_CATEGORIES.length; index += 2) {
      rows.push(CATALOG_CATEGORIES.slice(index, index + 2));
    }
    return rows;
  }, []);

  const canSave = draft.name.trim().length > 0 && draft.price.trim().length > 0;

  function update(patch: Partial<ProductDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end"
      >
        <Pressable
          accessibilityLabel="Cerrar modal"
          className="absolute inset-0 bg-inverse-surface/40"
          onPress={onClose}
        />

        <View
          className="w-full max-w-[448px] self-center rounded-t-3xl bg-surface-container-lowest px-4 shadow-[0_-12px_40px_rgba(15,23,42,0.12)]"
          style={{ paddingBottom: 16 + bottom, paddingTop: 8 }}
        >
          {/* Pull handle + header */}
          <View className="items-center gap-2">
            <View className="h-1.5 w-10 rounded-full bg-outline-variant/60" />
            <View className="w-full flex-row items-center justify-between pt-1">
              <View className="min-w-0 flex-1 pr-2">
                <Text className="text-headline-md font-semibold text-on-surface">
                  {mode === 'create' ? 'Nuevo producto' : 'Ficha de Catálogo'}
                </Text>
                <Text className="text-body-sm text-secondary">
                  Ajusta parámetros de inventario y estimación
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Cerrar modal"
                accessibilityRole="button"
                className="h-9 w-9 items-center justify-center rounded-full bg-surface-container active:bg-surface-container-high"
                onPress={onClose}
              >
                <MaterialIcons name="close" size={20} color="#434655" />
              </Pressable>
            </View>
          </View>

          <ScrollView
            className="mt-4"
            contentContainerClassName="gap-2"
            keyboardShouldPersistTaps="handled"
            style={{ maxHeight: FORM_MAX_HEIGHT }}
          >
            {/* Product name */}
            <FieldLabel>Nombre del Producto</FieldLabel>
            <TextInput
              accessibilityLabel="Nombre del Producto"
              className={`h-12 rounded-xl px-3.5 text-body-md text-on-surface ${
                focusedField === 'name'
                  ? 'bg-surface-container-lowest shadow-[0_0_0_2px_#2563eb]'
                  : 'bg-surface-container-low'
              }`}
              onBlur={() => setFocusedField(null)}
              onChangeText={(name) => update({ name })}
              onFocus={() => setFocusedField('name')}
              placeholder="Ej. Pechuga de Pollo"
              placeholderTextColor="#565e74"
              value={draft.name}
            />

            {/* Category grid */}
            <FieldLabel>Categoría principal</FieldLabel>
            <View className="gap-2">
              {categoryRows.map((row) => (
                <View key={row[0].id} className="flex-row gap-2">
                  {row.map((category) => {
                    const selected = category.id === draft.categoryId;
                    return (
                      <Pressable
                        key={category.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        className={`h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl px-3 ${
                          selected
                            ? 'bg-primary-subtle shadow-sm'
                            : 'bg-surface-container-low active:bg-surface-container'
                        }`}
                        onPress={() => update({ categoryId: category.id })}
                      >
                        <MaterialIcons
                          name={category.icon}
                          size={16}
                          color={selected ? '#004ac6' : '#565e74'}
                        />
                        <Text
                          className={`text-label-md font-semibold ${
                            selected ? 'text-primary' : 'text-secondary'
                          }`}
                        >
                          {category.formLabel}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>

            {/* Unit selector */}
            <FieldLabel>Unidad o Presentación</FieldLabel>
            <ScrollView
              contentContainerClassName="flex-row gap-2 py-0.5"
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {PRODUCT_UNITS.map((unit) => {
                const selected = unit.id === draft.unit;
                return (
                  <Pressable
                    key={unit.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    className={`h-9 shrink-0 items-center justify-center rounded-lg px-3.5 ${
                      selected
                        ? 'bg-primary-container'
                        : 'bg-surface-container-low active:bg-surface-container'
                    }`}
                    onPress={() => update({ unit: unit.id as ProductUnitId })}
                  >
                    <Text
                      className={`text-label-md font-semibold ${
                        selected ? 'text-on-primary' : 'text-secondary'
                      }`}
                    >
                      {unit.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Reference price */}
            <FieldLabel>Precio de Referencia</FieldLabel>
            <View
              className={`h-12 flex-row items-center rounded-xl bg-surface-container-low ${
                focusedField === 'price'
                  ? 'bg-surface-container-lowest shadow-[0_0_0_2px_#2563eb]'
                  : ''
              }`}
            >
              <View className="h-12 items-center justify-center pl-3.5 pr-2">
                <Text className="text-headline-sm font-semibold text-on-surface">
                  C$
                </Text>
              </View>
              <TextInput
                accessibilityLabel="Precio de Referencia"
                className="h-12 min-w-0 flex-1 rounded-xl pr-3.5 text-numeric-currency font-bold tracking-[-0.02em] text-on-surface"
                keyboardType="decimal-pad"
                onBlur={() => setFocusedField(null)}
                onChangeText={(price) => update({ price })}
                onFocus={() => setFocusedField('price')}
                value={draft.price}
              />
            </View>
            <Text className="text-body-sm text-secondary">
              Utilizado para calcular el subtotal anticipado del carrito.
            </Text>

            {/* Variable price switch */}
            <View className="mt-1 flex-row items-center justify-between gap-2 rounded-xl bg-surface-container-low p-3">
              <View className="min-w-0 flex-1">
                <View className="flex-row items-center gap-1.5">
                  <MaterialIcons name="bolt" size={18} color="#b45309" />
                  <Text
                    className="text-label-md font-semibold text-on-surface"
                    numberOfLines={1}
                  >
                    Marcar como precio variable
                  </Text>
                </View>
                <Text className="mt-0.5 text-body-sm text-secondary">
                  Te avisará si cambia durante compras en mercado
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Marcar como precio variable"
                accessibilityRole="switch"
                accessibilityState={{ checked: draft.isVariable }}
                className="h-7 w-12 shrink-0 flex-row items-center rounded-full p-0.5"
                style={{
                  backgroundColor: draft.isVariable ? '#2563eb' : '#c3c6d7',
                }}
                onPress={() => update({ isVariable: !draft.isVariable })}
              >
                <View
                  className="h-6 w-6 rounded-full bg-on-primary shadow-sm"
                  style={{
                    alignSelf: draft.isVariable ? 'flex-end' : 'flex-start',
                  }}
                />
              </Pressable>
            </View>
          </ScrollView>

          {/* Actions */}
          <View className="gap-2 pt-4">
            <Pressable
              accessibilityRole="button"
              className={`h-12 flex-row items-center justify-center gap-2 rounded-xl shadow-md active:scale-[0.98] ${
                canSave
                  ? 'bg-primary-container active:bg-primary-deep'
                  : 'bg-surface-container'
              }`}
              disabled={!canSave}
              onPress={() => onSave(draft)}
            >
              <MaterialIcons
                name="check"
                size={20}
                color={canSave ? '#ffffff' : '#737686'}
              />
              <Text
                className={`text-label-lg font-semibold ${
                  canSave ? 'text-on-primary' : 'text-outline'
                }`}
              >
                Guardar Cambios
              </Text>
            </Pressable>

            {mode === 'edit' && product ? (
              <Pressable
                accessibilityRole="button"
                className="h-10 flex-row items-center justify-center gap-1 rounded-xl bg-transparent active:bg-error-container/30"
                onPress={() => onArchive(product)}
              >
                <MaterialIcons name="archive" size={18} color="#ba1a1a" />
                <Text className="text-label-md font-semibold text-error">
                  Archivar del catálogo
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function FieldLabel({ children }: { children: string }) {
  return (
    <Text className="text-label-md font-semibold text-on-surface">
      {children}
    </Text>
  );
}
