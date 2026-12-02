import { MaterialIcons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';

export function PriceAlertCard() {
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
              <Text className="text-[11px] font-bold text-amber-800">
                4 ítems
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color="#92400e" />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}
