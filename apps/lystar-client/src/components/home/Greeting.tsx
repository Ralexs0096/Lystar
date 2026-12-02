import { Text, View } from 'react-native';

export function Greeting() {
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
