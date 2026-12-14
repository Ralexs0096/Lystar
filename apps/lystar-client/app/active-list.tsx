import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ItemStatus = 'pending' | 'completed' | 'out_of_stock';
type Filter = 'pending' | 'all' | 'completed';

interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
  detail: string;
  price: string;
  category: string;
  status: ItemStatus;
  previousPrice?: string;
  replacement?: string;
  edited?: boolean;
}

interface GroceryCategory {
  id: string;
  title: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  items: GroceryItem[];
}

const INITIAL_CATEGORIES: GroceryCategory[] = [
  {
    id: 'meat',
    title: 'Carnes y Embutidos',
    icon: 'lunch-dining',
    items: [
      {
        id: 'chicken',
        name: 'Pechuga de Pollo',
        quantity: '3 lbs',
        detail: 'Carniceria san pablo',
        price: '7.50',
        category: 'meat',
        status: 'pending',
      },
      {
        id: 'ground-beef',
        name: 'Carne molida especial',
        quantity: '2 lbs',
        detail: 'Carniceria',
        price: '9.80',
        previousPrice: '8.50',
        category: 'meat',
        status: 'pending',
      },
      {
        id: 'fish',
        name: 'Filete de Pescado blanco',
        quantity: '1 lb',
        detail: 'No disponible en puesto',
        price: '9.00',
        replacement: 'Corvina fresca (C$ 8.20)',
        category: 'meat',
        status: 'pending',
      },
    ],
  },
  {
    id: 'produce',
    title: 'Verduras y Frutas (Mercado Central)',
    icon: 'spa',
    items: [
      {
        id: 'tomato',
        name: 'Tomate de cocina',
        quantity: '4 lbs',
        detail: '',
        price: '4.20',
        category: 'produce',
        status: 'pending',
        edited: true,
      },
      {
        id: 'avocado',
        name: 'Aguacate Hass',
        quantity: '3 un.',
        detail: 'Don Luis no trajo',
        price: '0.00',
        category: 'produce',
        status: 'out_of_stock',
      },
      {
        id: 'onion',
        name: 'Cebolla morada',
        quantity: '2 lbs',
        detail: 'Red pequeña',
        price: '2.40',
        category: 'produce',
        status: 'pending',
      },
    ],
  },
  {
    id: 'pantry',
    title: 'Granos Básicos y Despensa',
    icon: 'inventory-2',
    items: [
      {
        id: 'rice',
        name: 'Arroz Grano Largo',
        quantity: '5 lbs',
        detail: 'Confirmado',
        price: '4.50',
        category: 'pantry',
        status: 'completed',
      },
      {
        id: 'beans',
        name: 'Frijoles Rojos de Seda',
        quantity: '4 lbs',
        detail: 'Cosecha nueva',
        price: '5.20',
        category: 'pantry',
        status: 'completed',
      },
    ],
  },
];

const FILTERS: {
  id: Filter;
  label: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
}[] = [
  { id: 'pending', label: 'Pendientes (7)', icon: 'hourglass-empty' },
  { id: 'all', label: 'Todos (25)' },
  { id: 'completed', label: 'Comprados (18)', icon: 'check-circle' },
];

export default function ActiveListScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [filter, setFilter] = useState<Filter>('pending');
  const [quickAddValue, setQuickAddValue] = useState('');
  const [editingItem, setEditingItem] = useState<GroceryItem | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editQuantity, setEditQuantity] = useState('');
  const [isVariablePrice, setIsVariablePrice] = useState(false);

  const visibleCategories = useMemo(
    () =>
      categories
        .map((category) => ({
          ...category,
          items: category.items.filter((item) => {
            if (filter === 'completed') return item.status === 'completed';
            if (filter === 'pending') return item.status !== 'completed';
            return true;
          }),
        }))
        .filter((category) => category.items.length > 0),
    [categories, filter],
  );

  function updateItem(itemId: string, update: Partial<GroceryItem>) {
    setCategories((current) =>
      current.map((category) => ({
        ...category,
        items: category.items.map((item) =>
          item.id === itemId ? { ...item, ...update } : item,
        ),
      })),
    );
  }

  function toggleItem(item: GroceryItem) {
    if (item.status === 'out_of_stock') return;
    updateItem(item.id, {
      status: item.status === 'completed' ? 'pending' : 'completed',
    });
  }

  function openEditor(item: GroceryItem) {
    setEditingItem(item);
    setEditPrice(item.price);
    setEditQuantity(item.quantity);
    setIsVariablePrice(Boolean(item.previousPrice));
  }

  function saveEdit() {
    if (!editingItem) return;
    updateItem(editingItem.id, {
      price: editPrice || editingItem.price,
      quantity: editQuantity || editingItem.quantity,
      edited: true,
      previousPrice: isVariablePrice
        ? (editingItem.previousPrice ?? editingItem.price)
        : undefined,
    });
    setEditingItem(null);
  }

  function addItem() {
    const name = quickAddValue.trim();
    if (!name) return;
    const newItem: GroceryItem = {
      id: `${Date.now()}`,
      name,
      quantity: '1 ud.',
      detail: 'Agregado recién',
      price: '3.00',
      category: 'meat',
      status: 'pending',
    };
    setCategories((current) =>
      current.map((category) =>
        category.id === 'meat'
          ? { ...category, items: [newItem, ...category.items] }
          : category,
      ),
    );
    setQuickAddValue('');
    setFilter('pending');
  }

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar barStyle="dark-content" />

      <View
        className="z-10 flex-row items-center gap-1 border-b border-slate-200 bg-white px-3"
        style={{ paddingTop: top, height: top + 56 }}
      >
        <Pressable
          accessibilityLabel="Volver"
          accessibilityRole="button"
          className="h-10 w-10 items-center justify-center rounded-full active:bg-slate-100"
          onPress={() => router.back()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#0f172a" />
        </Pressable>
        <Text
          className="flex-1 text-base font-bold text-slate-900"
          numberOfLines={1}
        >
          Lista Activa Mercado
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-4 pt-5"
        contentContainerStyle={{ paddingBottom: 112 + bottom }}
        showsVerticalScrollIndicator={false}
      >
        <ScrollView
          horizontal
          contentContainerClassName="gap-2"
          showsHorizontalScrollIndicator={false}
        >
          {FILTERS.map((option) => {
            const selected = filter === option.id;
            return (
              <Pressable
                key={option.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={`h-9 flex-row items-center justify-center gap-1.5 rounded-full border px-3.5 ${
                  selected
                    ? 'border-blue-600 bg-blue-600'
                    : 'border-slate-200 bg-slate-100'
                }`}
                onPress={() => setFilter(option.id)}
              >
                {option.icon ? (
                  <MaterialIcons
                    name={option.icon}
                    size={17}
                    color={selected ? '#ffffff' : '#64748b'}
                  />
                ) : null}
                <Text
                  className={`text-xs font-bold ${
                    selected ? 'text-white' : 'text-slate-600'
                  }`}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {visibleCategories.map((category) => {
          const allCompleted = category.items.every(
            (item) => item.status === 'completed',
          );
          return (
            <View key={category.id} className="gap-2">
              <View className="flex-row items-center justify-between px-1">
                <View className="min-w-0 flex-1 flex-row items-center gap-2">
                  <MaterialIcons
                    name={category.icon}
                    size={20}
                    color="#2563eb"
                  />
                  <Text
                    className="flex-1 text-[11px] font-bold uppercase tracking-wider text-slate-500"
                    numberOfLines={2}
                  >
                    {category.title}
                  </Text>
                </View>
                <Text
                  className={`ml-2 text-[11px] font-bold ${
                    allCompleted ? 'text-blue-600' : 'text-slate-500'
                  }`}
                >
                  {allCompleted
                    ? 'Completado'
                    : `${category.items.length} artículos`}
                </Text>
              </View>

              <View className="gap-2">
                {category.items.map((item) => (
                  <GroceryItemCard
                    key={item.id}
                    item={item}
                    onEdit={() => openEditor(item)}
                    onToggle={() => toggleItem(item)}
                  />
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View
        className="absolute left-3 right-3 z-20 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
        style={{ bottom: bottom + 12 }}
      >
        <View className="flex-row items-center gap-2">
          <Pressable
            accessibilityLabel="Balanza de pesaje rápida"
            className="h-11 w-11 items-center justify-center rounded-xl border border-blue-100 bg-blue-50"
          >
            <MaterialIcons name="scale" size={22} color="#2563eb" />
          </Pressable>
          <TextInput
            accessibilityLabel="Agregar producto a la lista"
            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-sm text-slate-900"
            onChangeText={setQuickAddValue}
            onSubmitEditing={addItem}
            placeholder="+ Agregar producto a la lista..."
            placeholderTextColor="#64748b"
            returnKeyType="done"
            value={quickAddValue}
          />
          <Pressable
            accessibilityLabel="Agregar producto"
            accessibilityRole="button"
            className="h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-md active:bg-blue-700"
            onPress={addItem}
          >
            <MaterialIcons name="arrow-upward" size={20} color="#ffffff" />
          </Pressable>
        </View>
      </View>

      <Modal
        animationType="slide"
        onRequestClose={() => setEditingItem(null)}
        transparent
        visible={editingItem !== null}
      >
        <View className="flex-1 justify-end">
          <Pressable
            accessibilityLabel="Cerrar edición"
            className="absolute inset-0 bg-slate-900/40"
            onPress={() => setEditingItem(null)}
          />
          <View className="max-h-[85%] gap-3 rounded-t-3xl border-t border-slate-200 bg-white px-5 pb-8 pt-3">
            <View className="mb-1 h-1.5 w-12 self-center rounded-full bg-slate-300" />
            <View className="flex-row items-center justify-between">
              <View className="min-w-0 flex-1 pr-2">
                <Text className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  Ajuste de Puesto
                </Text>
                <Text
                  className="text-base font-bold text-slate-900"
                  numberOfLines={1}
                >
                  {editingItem?.name}
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Cerrar"
                className="h-10 w-10 items-center justify-center rounded-full bg-slate-100"
                onPress={() => setEditingItem(null)}
              >
                <MaterialIcons name="close" size={20} color="#64748b" />
              </Pressable>
            </View>

            <View className="gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <Text className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Cantidad Pesada
              </Text>
              <View className="flex-row items-center justify-between">
                <Pressable
                  accessibilityLabel="Reducir cantidad"
                  className="h-11 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white"
                  onPress={() =>
                    adjustQuantity(editQuantity, setEditQuantity, -0.5)
                  }
                >
                  <MaterialIcons name="remove" size={20} color="#0f172a" />
                </Pressable>
                <TextInput
                  className="min-w-0 flex-1 text-center text-base font-bold text-slate-900"
                  onChangeText={setEditQuantity}
                  value={editQuantity}
                />
                <Pressable
                  accessibilityLabel="Aumentar cantidad"
                  className="h-11 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white"
                  onPress={() =>
                    adjustQuantity(editQuantity, setEditQuantity, 0.5)
                  }
                >
                  <MaterialIcons name="add" size={20} color="#0f172a" />
                </Pressable>
              </View>
            </View>

            <View className="gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Precio Final Marcado
                </Text>
                <Text className="text-[10px] font-bold text-amber-600">
                  Tarifa Variable
                </Text>
              </View>
              <View className="flex-row items-center rounded-lg border border-slate-200 bg-white px-3">
                <Text className="mr-2 text-lg font-bold text-slate-900">
                  C$
                </Text>
                <TextInput
                  className="h-11 min-w-0 flex-1 text-lg font-bold text-slate-900"
                  keyboardType="decimal-pad"
                  onChangeText={setEditPrice}
                  value={editPrice}
                />
              </View>
              <Pressable
                className="flex-row items-center gap-2"
                onPress={() => setIsVariablePrice((current) => !current)}
              >
                <MaterialIcons
                  name={
                    isVariablePrice ? 'check-box' : 'check-box-outline-blank'
                  }
                  size={20}
                  color={isVariablePrice ? '#2563eb' : '#64748b'}
                />
                <Text className="flex-1 text-xs text-slate-800">
                  Confirmar como precio de balanza fluctuante
                </Text>
              </Pressable>
            </View>

            <View className="flex-row gap-2.5">
              <Pressable
                className="h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50"
                onPress={() => {
                  if (editingItem) {
                    updateItem(editingItem.id, {
                      replacement: 'Sustituto por confirmar',
                    });
                  }
                  setEditingItem(null);
                }}
              >
                <MaterialIcons name="swap-horiz" size={18} color="#1d4ed8" />
                <Text className="text-xs font-bold text-blue-700">
                  Sustituir
                </Text>
              </Pressable>
              <Pressable
                className="h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50"
                onPress={() => {
                  if (editingItem) {
                    updateItem(editingItem.id, { status: 'out_of_stock' });
                  }
                  setEditingItem(null);
                }}
              >
                <MaterialIcons name="block" size={18} color="#b91c1c" />
                <Text className="text-xs font-bold text-red-700">
                  Marcar Agotado
                </Text>
              </Pressable>
            </View>

            <Pressable
              className="h-12 flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 active:bg-blue-700"
              onPress={saveEdit}
            >
              <MaterialIcons name="check" size={20} color="#ffffff" />
              <Text className="text-sm font-bold text-white">
                Guardar y Continuar Compra
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function adjustQuantity(
  quantity: string,
  setQuantity: (value: string) => void,
  delta: number,
) {
  const currentValue = Number.parseFloat(quantity);
  if (!Number.isFinite(currentValue)) return;
  setQuantity(`${Math.max(0.5, currentValue + delta)} lbs`);
}

function GroceryItemCard({
  item,
  onEdit,
  onToggle,
}: {
  item: GroceryItem;
  onEdit: () => void;
  onToggle: () => void;
}) {
  const completed = item.status === 'completed';
  const unavailable = item.status === 'out_of_stock';
  const muted = completed || unavailable || Boolean(item.replacement);

  return (
    <View
      className={`gap-2 rounded-xl border border-slate-200 p-3 shadow-sm ${
        completed
          ? 'bg-white/75 opacity-80'
          : unavailable
            ? 'bg-slate-50 opacity-75'
            : 'bg-white'
      }`}
    >
      <View className="min-h-10 flex-row items-center justify-between gap-2">
        <View className="min-w-0 flex-1 flex-row items-center gap-3">
          <Pressable
            accessibilityLabel={
              completed ? 'Desmarcar ítem' : 'Marcar como comprado'
            }
            accessibilityRole="button"
            accessibilityState={{ checked: completed }}
            className={`h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
              completed
                ? 'bg-blue-600'
                : unavailable
                  ? 'bg-red-100'
                  : 'border-2 border-slate-300 bg-white'
            }`}
            disabled={unavailable}
            onPress={onToggle}
          >
            <MaterialIcons
              name={unavailable ? 'block' : 'check'}
              size={18}
              color={
                completed ? '#ffffff' : unavailable ? '#b91c1c' : '#ffffff'
              }
            />
          </Pressable>
          <Pressable className="min-w-0 flex-1" onPress={onEdit}>
            <Text
              className={`text-sm font-semibold ${
                muted ? 'text-slate-500' : 'text-slate-900'
              } ${muted ? 'line-through' : ''}`}
              numberOfLines={1}
            >
              {item.name}
            </Text>
            <View className="mt-0.5 flex-row flex-wrap items-center gap-1">
              <Text
                className={`text-xs ${
                  unavailable ? 'text-slate-400' : 'text-slate-500'
                }`}
                numberOfLines={1}
              >
                {unavailable
                  ? `${item.quantity} • ${item.detail}`
                  : `${item.quantity}${item.detail ? ` • ${item.detail}` : ''}`}
              </Text>
              {item.edited ? (
                <Text className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                  Editado
                </Text>
              ) : null}
            </View>
          </Pressable>
        </View>

        <Pressable
          className="flex-shrink-0 flex-row items-center gap-2"
          onPress={onEdit}
        >
          {unavailable ? (
            <Text className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
              Agotado
            </Text>
          ) : null}
          <View className="items-end">
            <Text
              className={`text-sm font-bold tabular-nums ${
                item.previousPrice || item.edited
                  ? 'text-amber-600'
                  : unavailable || muted
                    ? 'text-slate-400'
                    : 'text-slate-900'
              }`}
            >
              C$ {item.price}
            </Text>
            {item.previousPrice ? (
              <Text className="text-[11px] text-slate-400 line-through">
                C$ {item.previousPrice}
              </Text>
            ) : null}
          </View>
          {item.category === 'meat' && item.id !== 'fish' ? (
            <View
              className={`h-5 w-5 items-center justify-center rounded-full ${
                item.previousPrice ? 'bg-amber-100' : 'bg-slate-100'
              }`}
            >
              <Text
                className={`text-[10px] font-bold ${
                  item.previousPrice ? 'text-amber-800' : 'text-slate-600'
                }`}
              >
                {item.previousPrice ? 'L' : 'A'}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {item.previousPrice ? (
        <View className="flex-row items-center gap-1.5 rounded-lg border border-amber-100 bg-amber-50 px-2.5 py-1.5">
          <MaterialIcons name="trending-up" size={15} color="#d97706" />
          <Text className="text-[10px] font-bold text-amber-700">
            Precio variable (+15%)
          </Text>
        </View>
      ) : null}

      {item.replacement ? (
        <View className="flex-row items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50 p-2.5">
          <View className="min-w-0 flex-1 flex-row items-center gap-2">
            <MaterialIcons name="swap-horiz" size={18} color="#1d4ed8" />
            <Text
              className="flex-1 text-xs font-bold text-blue-700"
              numberOfLines={1}
            >
              {item.replacement}
            </Text>
          </View>
          <Text className="rounded-full border border-blue-200 bg-white px-2 py-0.5 text-[10px] font-bold text-blue-700">
            Activo
          </Text>
        </View>
      ) : null}
    </View>
  );
}
