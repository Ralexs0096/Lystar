import '../global.css';

import { Stack } from 'expo-router';
import { useState } from 'react';
import { Platform, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { getDb } from '../src/db/client';

export default function RootLayout() {
  // Migrations run synchronously the first time the database is opened, so
  // eagerly opening it here surfaces failures with a readable message. On web
  // expo-sqlite's sync API throws until its SQLite worker has finished
  // loading, so web skips the eager open and runs migrations lazily on the
  // first database access (post-mount, when the worker is ready).
  const [migrationError] = useState(() => openNativeDatabase());

  if (migrationError) {
    return <Text>Database migration failed: {migrationError.message}</Text>;
  }

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  );
}

function openNativeDatabase(): Error | null {
  if (Platform.OS === 'web') {
    return null;
  }
  try {
    getDb();
    return null;
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
}
