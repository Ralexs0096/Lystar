import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';

import { CARD_MARGIN, CARD_WIDTH } from '../../constants/layout';
import { ActiveList } from '../../types/active-list';

export function ActiveListCard({
  list,
  isLast,
}: {
  list: ActiveList;
  isLast: boolean;
}) {
  const inProgress = list.status === 'in-progress';

  return (
    <Pressable
      className={`relative flex-shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm active:scale-[0.98] ${
        !inProgress ? 'opacity-95' : ''
      }`}
      style={{ width: CARD_WIDTH, marginRight: isLast ? 0 : CARD_MARGIN }}
      onPress={() => router.push('/active-list')}
      accessibilityRole="button"
      accessibilityLabel={`Abrir lista ${list.title}`}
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
          <Text className="text-xs font-medium text-slate-400">
            {list.date}
          </Text>
        </View>

        <View className="relative z-10 flex-col">
          <Text className="text-[20px] font-bold leading-snug tracking-tight text-slate-900">
            {list.title}
          </Text>
          <Text className="mt-0.5 text-xs text-slate-500">{list.subtitle}</Text>
        </View>

        <View className="relative z-10 flex-row gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
          <View className="flex-1">
            <Text className="text-xs font-medium text-slate-500">
              Total Gastado
            </Text>
            <View className="mt-0.5 flex-row items-baseline gap-1">
              <Text
                className={`text-xl font-bold ${
                  inProgress ? 'text-blue-600' : 'text-slate-400'
                }`}
              >
                {list.spent}
              </Text>
              {inProgress ? (
                <Text className="text-[10px] font-medium text-slate-400">
                  NIO
                </Text>
              ) : null}
            </View>
          </View>
          <View className="flex-1 border-l border-slate-200/60 pl-3">
            <Text className="text-xs font-medium text-slate-500">
              Presupuesto Est.
            </Text>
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
            onPress={() => router.push('/active-list')}
          >
            <MaterialIcons name="shopping-cart" size={20} color="#ffffff" />
            <Text className="text-sm font-semibold text-white">
              Continuar Compra
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            activeOpacity={0.9}
            className="min-h-[46px] flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-200/70 bg-slate-100 px-4"
            onPress={() => router.push('/active-list')}
          >
            <MaterialIcons name="visibility" size={18} color="#64748b" />
            <Text className="text-sm font-semibold text-slate-700">
              Ver detalle
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </Pressable>
  );
}
