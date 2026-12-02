import { ScrollView, StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Greeting, PriceAlertCard, ToolsGrid } from '../src/components/home';
import { Header } from '../src/components/layout';
import { ActiveListsCarousel } from '../src/features/active-lists';

export default function HomeScreen() {
  const { top } = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar barStyle="dark-content" />
      <Header />

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-4 pb-8"
        contentContainerStyle={{ paddingTop: top + 64 + 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Greeting />
        <ActiveListsCarousel />
        <PriceAlertCard />
        <ToolsGrid />
      </ScrollView>
    </View>
  );
}
