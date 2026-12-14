import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface CatalogHeaderProps {
  title: string;
  onBack: () => void;
  onCreate: () => void;
}

export function CatalogHeader({ title, onBack, onCreate }: CatalogHeaderProps) {
  const { top } = useSafeAreaInsets();

  return (
    <View
      className="absolute left-0 right-0 top-0 z-50 bg-background/85 shadow-[0_1px_8px_rgba(0,0,0,0.04)]"
      style={{ paddingTop: top }}
    >
      <View className="h-16 flex-row items-center justify-between gap-2 px-4">
        <View className="min-w-0 flex-1 flex-row items-center gap-1">
          <Pressable
            accessibilityLabel="Volver"
            accessibilityRole="button"
            className="h-11 w-11 items-center justify-center rounded-lg active:bg-surface-container"
            onPress={onBack}
          >
            <MaterialIcons name="arrow-back" size={24} color="#0b1c30" />
          </Pressable>
          <Text
            className="min-w-0 flex-1 text-headline-sm font-semibold tracking-[-0em] text-on-surface"
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>

        <Pressable
          accessibilityLabel="Crear producto"
          accessibilityRole="button"
          className="h-10 flex-row items-center gap-1 rounded-lg bg-primary-container px-3.5 shadow-sm active:scale-[0.98] active:bg-primary-deep"
          onPress={onCreate}
        >
          <MaterialIcons name="add" size={18} color="#ffffff" />
          <Text className="text-label-lg font-semibold tracking-[0.01em] text-on-primary">
            Nuevo
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
