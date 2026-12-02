import { MaterialIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function Header() {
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
          <Text className="text-xs font-medium text-emerald-700">
            Sincronizado
          </Text>
        </View>
      </View>
    </View>
  );
}
