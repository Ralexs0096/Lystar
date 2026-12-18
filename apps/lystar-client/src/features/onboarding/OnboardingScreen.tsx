import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ONBOARDING_NAME_MAX_LENGTH } from '../../db/services';

import { ColorPalette } from './ColorPalette';
import { useOnboardingStore } from './onboarding-store';

/**
 * First-run onboarding: one screen, all in Spanish, matching the app's
 * tone ("Hola, Annette", "Usuario local", "Nueva Lista"). Collects the
 * user's name and a preset favorite color, then commits both through the
 * onboarding service; the zustand flag flip that follows is what makes the
 * layout guard redirect to `/` — this screen never navigates on its own.
 */
export function OnboardingScreen() {
  const { top } = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [favoriteColor, setSelectedColor] = useState<string | null>(null);
  const completeOnboarding = useOnboardingStore(
    (state) => state.completeOnboarding,
  );

  const trimmedName = name.trim();
  const isNameBlank = name.length > 0 && trimmedName.length === 0;
  const canStart =
    trimmedName.length > 0 &&
    trimmedName.length <= ONBOARDING_NAME_MAX_LENGTH &&
    favoriteColor !== null;

  const handleStart = () => {
    if (!canStart || favoriteColor === null) {
      return;
    }
    try {
      completeOnboarding({ name: trimmedName, favoriteColor });
    } catch (error) {
      // The CTA is disabled until the input is valid, so reaching here means
      // the local transaction itself failed. The store is untouched, so the
      // user stays on this screen and can simply retry.
      console.error('Failed to complete onboarding:', error);
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="grow gap-6 px-6 pb-10"
          contentContainerStyle={{ paddingTop: top + 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-4 pt-10">
            <View className="h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-sm">
              <MaterialIcons name="shopping-basket" size={28} color="#ffffff" />
            </View>
            <View className="gap-1.5">
              <Text className="text-headline-lg font-bold tracking-tight text-on-surface">
                ¡Bienvenido a LyStar!
              </Text>
              <Text className="text-body-md text-on-surface-variant">
                Cuéntanos un poco sobre ti para personalizar tu experiencia.
              </Text>
            </View>
          </View>

          <View className="gap-6 rounded-2xl border border-border-subtle bg-surface-card p-5 shadow-sm">
            <View className="gap-2">
              <Text className="text-label-lg font-bold text-on-surface">
                ¿Cómo te llamas?
              </Text>
              <TextInput
                accessibilityLabel="Tu nombre"
                autoCapitalize="words"
                autoCorrect={false}
                className="h-12 rounded-xl border border-border-subtle bg-surface-card px-4 text-body-md text-on-surface shadow-sm"
                maxLength={ONBOARDING_NAME_MAX_LENGTH}
                onChangeText={setName}
                placeholder="Ej. Annette"
                placeholderTextColor="#737686"
                returnKeyType="done"
                value={name}
              />
              {isNameBlank ? (
                <Text className="text-body-sm text-error">
                  El nombre no puede quedar vacío.
                </Text>
              ) : (
                <Text className="text-body-sm text-outline">
                  Máximo {ONBOARDING_NAME_MAX_LENGTH} caracteres.
                </Text>
              )}
            </View>

            <View className="gap-2">
              <Text className="text-label-lg font-bold text-on-surface">
                Elige tu color favorito
              </Text>
              <ColorPalette
                selected={favoriteColor}
                onSelect={setSelectedColor}
              />
            </View>
          </View>

          <View className="mt-auto">
            <Pressable
              accessibilityLabel="Comenzar"
              accessibilityRole="button"
              accessibilityState={{ disabled: !canStart }}
              className={`min-h-[52px] items-center justify-center rounded-2xl px-6 active:scale-[0.98] ${
                canStart ? 'bg-primary' : 'bg-surface-container-high'
              }`}
              disabled={!canStart}
              onPress={handleStart}
            >
              <Text
                className={`text-body-lg font-bold ${
                  canStart ? 'text-on-primary' : 'text-outline'
                }`}
              >
                Comenzar
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
