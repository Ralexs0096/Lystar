import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ToolModuleItem } from '../../features/tools/tools.data';

export function ToolModule({
  icon,
  iconColor,
  iconBg,
  title,
  subtitle,
  badge,
  metric,
  progress,
  hoverBorder,
  href,
}: ToolModuleItem) {
  return (
    <Pressable
      className={`min-h-[142px] justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm active:scale-[0.97] ${hoverBorder ?? ''}`}
      onPress={href ? () => router.push(href) : undefined}
    >
      <View className="w-full flex-row items-center justify-between">
        <View
          className="h-10 w-10 items-center justify-center rounded-xl border"
          style={{ backgroundColor: iconBg, borderColor: `${iconColor}30` }}
        >
          <MaterialIcons name={icon} size={22} color={iconColor} />
        </View>
        {badge ? (
          <View className="rounded-full border border-slate-200/60 bg-slate-100 px-2 py-0.5">
            <Text className="text-[11px] font-medium text-slate-600">
              {badge}
            </Text>
          </View>
        ) : metric ? (
          <Text className="text-xs font-bold text-blue-700">{metric}</Text>
        ) : (
          <MaterialIcons name="arrow-forward" size={20} color="#94a3b8" />
        )}
      </View>

      <View className="mt-3 min-w-0">
        <Text className="text-[15px] font-bold text-slate-900">{title}</Text>
        <Text
          className="mt-1 text-xs leading-snug text-slate-500"
          numberOfLines={2}
        >
          {subtitle}
        </Text>
        {progress !== undefined ? (
          <View className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full border border-slate-200/50 bg-slate-100">
            <View
              className="h-full rounded-full bg-blue-600"
              style={{ width: `${progress}%` }}
            />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
