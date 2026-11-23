import '../global.css';

import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Stack } from 'expo-router';
import { Platform, Text } from 'react-native';

import migrations from '../src/db/drizzle/migrations';
import { getDb } from '../src/db/client';

export default function RootLayout() {
  // expo-sqlite's sync API throws on web until its worker has finished
  // loading, so the web tree skips the migration gate until the database is
  // actually used (post-mount, when the worker is ready).
  if (Platform.OS === 'web') {
    return <Stack />;
  }

  return <MigratedStack />;
}

function MigratedStack() {
  const { success, error } = useMigrations(getDb(), migrations);

  if (error) {
    return <Text>Database migration failed: {error.message}</Text>;
  }

  if (!success) {
    return null;
  }

  return <Stack />;
}
