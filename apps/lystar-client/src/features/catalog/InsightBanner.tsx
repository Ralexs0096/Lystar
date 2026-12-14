import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';

interface InsightBannerProps {
  total: number;
  variableCount: number;
}

export function InsightBanner({ total, variableCount }: InsightBannerProps) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  return (
    <View className="flex-row items-center justify-between gap-2 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
      <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
        <View className="relative h-8 w-8 items-center justify-center rounded-lg bg-primary-subtle">
          <MaterialIcons name="sync" size={18} color="#004ac6" />
          <View className="absolute -right-0.5 -top-0.5 h-2 w-2 items-center justify-center">
            <Animated.View
              className="absolute h-2 w-2 rounded-full bg-primary-bright opacity-75"
              style={{ transform: [{ scale: pulse }] }}
            />
            <View className="h-2 w-2 rounded-full bg-primary" />
          </View>
        </View>

        <View className="min-w-0 flex-1">
          <Text
            className="text-body-md font-semibold text-on-surface"
            numberOfLines={1}
          >
            {total} productos registrados
          </Text>
          <View className="mt-0.5 flex-row items-center gap-1">
            <View className="h-1.5 w-1.5 rounded-full bg-amber-text" />
            <Text className="text-body-sm text-secondary" numberOfLines={1}>
              {variableCount} con precio variable de mercado
            </Text>
          </View>
        </View>
      </View>

      <View className="rounded-md bg-surface-container-high px-2 py-1">
        <Text className="text-label-sm font-bold text-primary">EN VIVO</Text>
      </View>
    </View>
  );
}
