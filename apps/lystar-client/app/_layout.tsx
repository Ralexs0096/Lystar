import '../global.css';

import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Stack } from 'expo-router';
import { Text } from 'react-native';

import migrations from '../src/db/drizzle/migrations';
import { db } from '../src/db/client';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  if (error) {
    return <Text>Database migration failed: {error.message}</Text>;
  }

  if (!success) {
    return null;
  }

  return <Stack />;
}
