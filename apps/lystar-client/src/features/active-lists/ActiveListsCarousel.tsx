import { useCallback, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  View,
} from 'react-native';

import {
  CARD_WIDTH,
  CAROUSEL_STRIDE,
  SCREEN_WIDTH,
} from '../../constants/layout';
import { ActiveListCard } from './ActiveListCard';
import { ACTIVE_LISTS } from './active-lists.data';

export function ActiveListsCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offset = event.nativeEvent.contentOffset.x;
      const index = Math.round(offset / CAROUSEL_STRIDE);
      setActiveIndex(Math.max(0, Math.min(index, ACTIVE_LISTS.length - 1)));
    },
    [],
  );

  return (
    <View className="gap-2.5">
      <View className="flex-row items-center justify-between px-0.5">
        <View className="flex-row items-center gap-2">
          <Text className="text-base font-bold text-slate-900">
            Listas Activas
          </Text>
          <View className="rounded-full border border-blue-200/70 bg-blue-50 px-2 py-0.5">
            <Text className="text-xs font-bold text-blue-700">
              {ACTIVE_LISTS.length}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center gap-1.5">
          {ACTIVE_LISTS.map((_, i) => (
            <View
              key={i}
              className={`h-2 w-2 rounded-full ${
                i === activeIndex ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            />
          ))}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={CAROUSEL_STRIDE}
        snapToAlignment="start"
        contentContainerStyle={{ paddingRight: SCREEN_WIDTH - CARD_WIDTH }}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {ACTIVE_LISTS.map((list, index) => (
          <ActiveListCard
            key={list.id}
            list={list}
            isLast={index === ACTIVE_LISTS.length - 1}
          />
        ))}
      </ScrollView>
    </View>
  );
}
