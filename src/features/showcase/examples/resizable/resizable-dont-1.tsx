import { ResizableGroup, ResizablePanel } from "@/ui/components/resizable";
import * as React from "react";
import { Text, View } from "react-native";

const FILES = "Files";
const EDITOR = "Editor";
const PREVIEW = "Preview";
const SIZES: readonly number[] = [10, 80, 10];
const MINIMUMS: readonly number[] = [1, 1, 1];
export function ResizableDont1Example(): React.JSX.Element {
  return (
    <ResizableGroup defaultSizes={SIZES} minSizes={MINIMUMS} variant="outline" className="h-64">
      <ResizablePanel>
        <View className="flex-1 items-center justify-center p-4">
          <Text className="font-sans-semibold text-body text-foreground">{FILES}</Text>
        </View>
      </ResizablePanel>
      <ResizablePanel>
        <View className="flex-1 items-center justify-center p-4">
          <Text className="font-sans-semibold text-body text-foreground">{EDITOR}</Text>
        </View>
      </ResizablePanel>
      <ResizablePanel>
        <View className="flex-1 items-center justify-center p-4">
          <Text className="font-sans-semibold text-body text-foreground">{PREVIEW}</Text>
        </View>
      </ResizablePanel>
    </ResizableGroup>
  );
}
