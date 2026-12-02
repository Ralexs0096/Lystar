import { Text, View } from 'react-native';

import { ToolModule } from '../../features/tools/ToolModule';
import { TOOL_MODULES } from '../../features/tools/tools.data';

export function ToolsGrid() {
  return (
    <View className="gap-3">
      <Text className="px-1 text-base font-bold text-slate-900">
        Herramientas
      </Text>
      <View className="flex-row flex-wrap gap-3">
        {TOOL_MODULES.map((tool) => (
          <View key={tool.title} className="w-[48%] flex-1 min-w-[48%]">
            <ToolModule {...tool} />
          </View>
        ))}
      </View>
    </View>
  );
}
