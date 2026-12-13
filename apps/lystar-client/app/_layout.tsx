import '../global.css';

import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import { Stack } from 'expo-router';
import { Platform, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import migrations from '../src/db/drizzle/migrations';
import { getDb, getExpoSqliteDb } from '../src/db/client';

export default function RootLayout() {
  // expo-sqlite's sync API throws on web until its SQLite worker has finished
  // loading, so the web tree skips the migration gate until the database is
  // actually used (post-mount, when the worker is ready).
  return (
    <SafeAreaProvider>
      {Platform.OS === 'web' ? (
        <Stack screenOptions={{ headerShown: false }} />
      ) : (
        <MigratedStack />
      )}
    </SafeAreaProvider>
  );
}

function MigratedStack() {
  const { success, error } = useMigrations(getDb(), migrations);

  // Drizzle Studio dev tools, opened with shift + m in the `expo start`
  // terminal. Dev only: the plugin no-ops in production builds and the
  // __DEV__ check keeps that explicit at the call site. This subtree never
  // mounts on web, where the plugin is unsupported, so no platform guard.
  useDrizzleStudio(__DEV__ ? getExpoSqliteDb() : null);

  if (error) {
    return <Text>Database migration failed: {error.message}</Text>;
  }

  if (!success) {
    return null;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
