import { useCallback, useState } from 'react';
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_MARGIN = 12; // gap between carousel cards
const CARD_WIDTH = SCREEN_WIDTH * 0.86;

function Header() {
  const { top } = useSafeAreaInsets();

  return (
    <View
      className="absolute left-0 right-0 top-0 z-50 border-b border-slate-200/80 bg-white/90 px-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
      style={{ paddingTop: top }}
    >
      <View className="h-16 flex-row items-center justify-between">
        <View className="flex-row items-center gap-3">
          <View className="h-8 w-8 items-center justify-center rounded-lg bg-emerald-500">
            <MaterialIcons name="shopping-basket" size={20} color="#ffffff" />
          </View>
          <Text className="text-xl font-bold tracking-tight text-slate-900">
            LyStar
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1">
          <View className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <Text className="text-xs font-medium text-emerald-700">Sincronizado</Text>
        </View>
      </View>
    </View>
  );
}

function Greeting() {
  return (
    <View className="pt-2">
      <View className="flex-row items-center gap-1.5">
        <Text className="text-2xl font-bold tracking-tight text-slate-900">
          Hola, Annette
        </Text>
        <Text className="text-lg text-amber-500">✨</Text>
      </View>
    </View>
  );
}

type ListStatus = 'in-progress' | 'pending';

interface ActiveList {
  id: string;
  title: string;
  subtitle: string;
  status: ListStatus;
  assignee: string;
  date: string;
  spent: string;
  budget: string;
  progress: number;
  productsReady: string;
}

const ACTIVE_LISTS: ActiveList[] = [
  {
    id: '1',
    title: 'Compras 6 Nov',
    subtitle: 'Supermercado Central • Creada hoy',
    status: 'in-progress',
    assignee: 'Annette',
    date: 'Hoy',
    spent: 'C$ 48.50',
    budget: 'C$ 64.00',
    progress: 72,
    productsReady: '18 de 25 productos listos',
  },
  {
    id: '2',
    title: 'Súper 13 Nov',
    subtitle: 'Mercado Oriental • Programada',
    status: 'pending',
    assignee: 'Alex',
    date: '13 Nov',
    spent: 'C$ 0.00',
    budget: 'C$ 120.00',
    progress: 0,
    productsReady: '',
  },
];

function ActiveListCard({ list, isLast }: { list: ActiveList; isLast: boolean }) {
  const inProgress = list.status === 'in-progress';

  return (
    <View
      className={`relative flex-shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ${
        !inProgress ? 'opacity-95' : ''
      }`}
      style={{ width: CARD_WIDTH, marginRight: isLast ? 0 : CARD_MARGIN }}
    >
      <View className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-blue-50/70" />

      <View className="gap-3.5">
        <View className="relative z-10 flex-row items-center justify-between gap-2">
          <View className="flex-row flex-wrap items-center gap-2">
            <View
              className={`flex-row items-center gap-1.5 rounded-full border px-2.5 py-1 ${
                inProgress
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-slate-200 bg-slate-100'
              }`}
            >
              <View
                className={`h-1.5 w-1.5 rounded-full ${
                  inProgress ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              <Text
                className={`text-[11px] font-bold tracking-wide ${
                  inProgress ? 'text-emerald-700' : 'text-slate-600'
                }`}
              >
                {inProgress ? 'En curso' : 'Pendiente'}
              </Text>
            </View>

            <View className="flex-row items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1">
              <MaterialIcons name="person" size={14} color="#1d4ed8" />
              <Text className="text-[11px] font-medium text-blue-700">
                Para {list.assignee}
              </Text>
            </View>
          </View>
          <Text className="text-xs font-medium text-slate-400">{list.date}</Text>
        </View>

        <View className="relative z-10 flex-col">
          <Text className="text-[20px] font-bold leading-snug tracking-tight text-slate-900">
            {list.title}
          </Text>
          <Text className="mt-0.5 text-xs text-slate-500">{list.subtitle}</Text>
        </View>

        <View className="relative z-10 flex-row gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
          <View className="flex-1">
            <Text className="text-xs font-medium text-slate-500">Total Gastado</Text>
            <View className="mt-0.5 flex-row items-baseline gap-1">
              <Text
                className={`text-xl font-bold ${
                  inProgress ? 'text-blue-600' : 'text-slate-400'
                }`}
              >
                {list.spent}
              </Text>
              {inProgress ? (
                <Text className="text-[10px] font-medium text-slate-400">NIO</Text>
              ) : null}
            </View>
          </View>
          <View className="flex-1 border-l border-slate-200/60 pl-3">
            <Text className="text-xs font-medium text-slate-500">Presupuesto Est.</Text>
            <Text className="mt-0.5 text-xl font-bold text-slate-800">
              {list.budget}
            </Text>
          </View>
        </View>

        {inProgress ? (
          <View className="relative z-10 gap-1.5">
            <View className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <View
                className="h-full rounded-full bg-blue-600"
                style={{ width: `${list.progress}%` }}
              />
            </View>
            <View className="flex-row items-center justify-between text-xs">
              <Text className="font-medium text-slate-500">
                {list.productsReady}
              </Text>
              <Text className="font-label-sm font-bold text-blue-700">
                {list.progress}%
              </Text>
            </View>
          </View>
        ) : null}
      </View>

      <View className="pt-2">
        {inProgress ? (
          <TouchableOpacity
            activeOpacity={0.9}
            className="min-h-[46px] flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 shadow-sm shadow-blue-600/25"
          >
            <MaterialIcons name="shopping-cart" size={20} color="#ffffff" />
            <Text className="text-sm font-semibold text-white">Continuar Compra</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            activeOpacity={0.9}
            className="min-h-[46px] flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-200/70 bg-slate-100 px-4"
          >
            <MaterialIcons name="visibility" size={18} color="#64748b" />
            <Text className="text-sm font-semibold text-slate-700">Ver detalle</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function ActiveListsCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offset = event.nativeEvent.contentOffset.x;
      const index = Math.round(offset / (CARD_WIDTH + CARD_MARGIN));
      setActiveIndex(Math.max(0, Math.min(index, ACTIVE_LISTS.length - 1)));
    },
    []
  );

  return (
    <View className="gap-2.5">
      <View className="flex-row items-center justify-between px-0.5">
        <View className="flex-row items-center gap-2">
          <Text className="text-base font-bold text-slate-900">Listas Activas</Text>
          <View className="rounded-full border border-blue-200/70 bg-blue-50 px-2 py-0.5">
            <Text className="text-xs font-bold text-blue-700">
              {ACTIVE_LISTS.length}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center gap-1.5">
          {ACTIVE_LISTS.map((_, i) => (
            <View
              key={i}
              className={`h-2 w-2 rounded-full ${
                i === activeIndex ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            />
          ))}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={CARD_WIDTH + CARD_MARGIN}
        snapToAlignment="start"
        contentContainerStyle={{ paddingRight: SCREEN_WIDTH - CARD_WIDTH }}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {ACTIVE_LISTS.map((list, index) => (
          <ActiveListCard
            key={list.id}
            list={list}
            isLast={index === ACTIVE_LISTS.length - 1}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function PriceAlertCard() {
  return (
    <View className="relative overflow-hidden rounded-2xl border border-amber-200/70 bg-amber-50/80 p-4 shadow-sm">
      <View className="absolute bottom-0 left-0 top-0 w-1.5 bg-amber-500" />

      <View className="flex-row items-start justify-between gap-3 pl-2">
        <View className="flex-row items-center gap-2.5">
          <View className="h-10 w-10 items-center justify-center rounded-xl border border-amber-200 bg-amber-100">
            <MaterialIcons name="price-change" size={22} color="#92400e" />
          </View>
          <Text className="flex-1 text-[15px] font-bold leading-snug text-slate-900">
            Diferencias de precio detectadas
          </Text>
        </View>
        <View className="h-6 w-6 items-center justify-center rounded-full bg-amber-500 shadow-sm">
          <Text className="text-xs font-bold text-white">4</Text>
        </View>
      </View>

      <Text className="pl-2 text-xs leading-relaxed text-slate-600">
        Tienes 4 productos con actualización de precio o sustitutos en el puesto
      </Text>

      <View className="pl-2 pt-1">
        <TouchableOpacity
          activeOpacity={0.9}
          className="min-h-[44px] flex-row items-center justify-between rounded-xl border border-amber-200/80 bg-white px-3.5 shadow-sm"
        >
          <View className="flex-row items-center gap-2">
            <MaterialIcons name="sync-alt" size={20} color="#b45309" />
            <Text className="text-xs font-bold text-amber-900">
              Revisar y Actualizar Precios
            </Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="rounded-full border border-amber-200 bg-amber-100 px-2 py-0.5">
              <Text className="text-[11px] font-bold text-amber-800">4 ítems</Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color="#92400e" />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function ToolModule({
  icon,
  iconColor,
  iconBg,
  title,
  subtitle,
  badge,
  metric,
  progress,
  hoverBorder,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  badge?: string;
  metric?: string;
  progress?: number;
  hoverBorder?: string;
}) {
  return (
    <Pressable
      className={`min-h-[142px] justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm active:scale-[0.97] ${hoverBorder ?? ''}`}
    >
      <View className="w-full flex-row items-center justify-between">
        <View
          className="h-10 w-10 items-center justify-center rounded-xl border"
          style={{ backgroundColor: iconBg, borderColor: `${iconColor}30` }}
        >
          <MaterialIcons name={icon} size={22} color={iconColor} />
        </View>
        {badge ? (
          <View className="rounded-full border border-slate-200/60 bg-slate-100 px-2 py-0.5">
            <Text className="text-[11px] font-medium text-slate-600">{badge}</Text>
          </View>
        ) : metric ? (
          <Text className="text-xs font-bold text-blue-700">{metric}</Text>
        ) : (
          <MaterialIcons name="arrow-forward" size={20} color="#94a3b8" />
        )}
      </View>

      <View className="mt-3 min-w-0">
        <Text className="text-[15px] font-bold text-slate-900">{title}</Text>
        <Text
          className="mt-1 text-xs leading-snug text-slate-500"
          numberOfLines={2}
        >
          {subtitle}
        </Text>
        {progress !== undefined ? (
          <View className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full border border-slate-200/50 bg-slate-100">
            <View
              className="h-full rounded-full bg-blue-600"
              style={{ width: `${progress}%` }}
            />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

function ToolsGrid() {
  return (
    <View className="gap-3">
      <Text className="px-1 text-base font-bold text-slate-900">Herramientas</Text>
      <View className="flex-row flex-wrap gap-3">
        <View className="w-[48%] flex-1 min-w-[48%]">
          <ToolModule
            icon="playlist-add"
            iconColor="#2563eb"
            iconBg="#eff6ff"
            title="Nueva Lista"
            subtitle="Planificar y asignar compra"
            hoverBorder="active:border-blue-300"
          />
        </View>
        <View className="w-[48%] flex-1 min-w-[48%]">
          <ToolModule
            icon="inventory-2"
            iconColor="#2563eb"
            iconBg="#eff6ff"
            title="Catálogo"
            subtitle="142 productos y precios base"
            badge="Ayer"
            hoverBorder="active:border-blue-300"
          />
        </View>
        <View className="w-[48%] flex-1 min-w-[48%]">
          <ToolModule
            icon="insights"
            iconColor="#2563eb"
            iconBg="#eff6ff"
            title="Reportes de Gastos"
            subtitle="Carnes 38% del mes"
            metric="C$ 312.80"
            progress={65}
            hoverBorder="active:border-blue-300"
          />
        </View>
        <View className="w-[48%] flex-1 min-w-[48%]">
          <ToolModule
            icon="history"
            iconColor="#d97706"
            iconBg="#fffbeb"
            title="Historial"
            subtitle="28 listas cerradas"
            badge="28 listas"
            hoverBorder="active:border-amber-300"
          />
        </View>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const { top } = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar barStyle="dark-content" />
      <Header />

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-4 pb-8"
        contentContainerStyle={{ paddingTop: top + 64 + 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Greeting />
        <ActiveListsCarousel />
        <PriceAlertCard />
        <ToolsGrid />
      </ScrollView>
    </View>
  );
}
