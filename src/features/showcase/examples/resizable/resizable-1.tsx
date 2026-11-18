import { ResizableGroup, ResizablePanel } from "@/ui/components/resizable";
import * as React from "react";
import { Text, View } from "react-native";

const HEADER = "Header";
const CONTENT = "Content";
const SIZES: readonly number[] = [25, 75];
const LABELS: readonly string[] = ["Header", "Content"];
export function Resizable1Example(): React.JSX.Element {
  return (
    <ResizableGroup direction="vertical" defaultSizes={SIZES} panelLabels={LABELS} variant="outline" className="h-64">
      <ResizablePanel>
        <View className="flex-1 items-center justify-center p-4">
          <Text className="font-sans-semibold text-body text-foreground">{HEADER}</Text>
        </View>
      </ResizablePanel>
      <ResizablePanel>
        <View className="flex-1 items-center justify-center p-4">
          <Text className="font-sans-semibold text-body text-foreground">{CONTENT}</Text>
        </View>
      </ResizablePanel>
    </ResizableGroup>
  );
}
