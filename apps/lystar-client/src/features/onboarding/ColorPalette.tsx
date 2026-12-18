import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { ONBOARDING_COLORS } from './onboarding.data';

interface ColorPaletteProps {
  /** Currently selected hex value; `null` until the user picks one. */
  selected: string | null;
  onSelect: (hex: string) => void;
}

export function ColorPalette({ selected, onSelect }: ColorPaletteProps) {
  return (
    <View className="flex-row flex-wrap gap-3">
      {ONBOARDING_COLORS.map((color) => {
        const isSelected = color.hex === selected;

        return (
          <Pressable
            key={color.hex}
            accessibilityLabel={`Color ${color.name}`}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            className={`h-12 w-12 items-center justify-center rounded-full border-2 active:scale-[0.92] ${
              isSelected
                ? 'border-primary shadow-[0_2px_8px_rgba(0,74,198,0.35)]'
                : 'border-border-subtle'
            }`}
            onPress={() => onSelect(color.hex)}
            style={{ backgroundColor: color.hex }}
          >
            {isSelected ? (
              <MaterialIcons name="check" size={20} color="#ffffff" />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
