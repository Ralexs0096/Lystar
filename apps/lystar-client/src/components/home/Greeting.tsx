import { Text, View } from 'react-native';

import { useOnboardingStore } from '../../features/onboarding';

export function Greeting() {
  // Web-safe by construction: the root layout resolves this store before
  // rendering any route (synchronously on native, once the SQLite worker is
  // up on web), so the name is always loaded by the time this mounts.
  // `null` (unresolved or no user row) falls back to a plain greeting.
  const userName = useOnboardingStore((state) => state.userName);

  return (
    <View className="pt-2">
      <View className="flex-row items-center gap-1.5">
        <Text className="text-2xl font-bold tracking-tight text-slate-900">
          {userName ? `Hola, ${userName}` : 'Hola'}
        </Text>
        <Text className="text-lg text-amber-500">✨</Text>
      </View>
    </View>
  );
}
