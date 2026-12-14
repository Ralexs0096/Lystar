import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, TextInput, View } from 'react-native';

interface SearchBarProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Buscar producto en el catálogo...',
}: SearchBarProps) {
  return (
    <View className="relative w-full flex-row items-center">
      <View className="pointer-events-none absolute left-3 top-0 bottom-0 justify-center">
        <MaterialIcons name="search" size={20} color="#565e74" />
      </View>

      <TextInput
        accessibilityLabel="Buscar producto en el catálogo"
        className="h-12 flex-1 rounded-xl bg-surface-container-lowest pl-10 pr-10 text-body-md text-on-surface shadow-sm"
        clearButtonMode="never"
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#565e74"
        returnKeyType="search"
        value={value}
      />

      {value.length > 0 ? (
        <Pressable
          accessibilityLabel="Limpiar búsqueda"
          accessibilityRole="button"
          className="absolute right-3 h-6 w-6 items-center justify-center rounded-full bg-surface-container active:bg-surface-container-high"
          onPress={() => onChangeText('')}
        >
          <MaterialIcons name="close" size={14} color="#434655" />
        </Pressable>
      ) : null}
    </View>
  );
}
