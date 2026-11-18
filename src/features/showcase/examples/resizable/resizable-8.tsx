import { ResizableGroup, ResizablePanel } from "@/ui/components/resizable";
import * as React from "react";
import { Text, View } from "react-native";

const ONE = "Navigation";
const TWO = "Toolbar";
const THREE = "Editor";
const OUTER: readonly number[] = [30, 70];
const INNER: readonly number[] = [20, 80];
export function Resizable8Example(): React.JSX.Element {
  return (
    <ResizableGroup defaultSizes={OUTER} handle="pill" variant="outline" className="h-64">
      <ResizablePanel>
        <View className="flex-1 items-center justify-center p-4">
          <Text className="font-sans-semibold text-body text-foreground">{ONE}</Text>
        </View>
      </ResizablePanel>
      <ResizablePanel>
        <ResizableGroup direction="vertical" defaultSizes={INNER} handle="pill" className="flex-1">
          <ResizablePanel>
            <View className="flex-1 items-center justify-center p-4">
              <Text className="font-sans-semibold text-body text-foreground">{TWO}</Text>
            </View>
          </ResizablePanel>
          <ResizablePanel>
            <View className="flex-1 items-center justify-center p-4">
              <Text className="font-sans-semibold text-body text-foreground">{THREE}</Text>
            </View>
          </ResizablePanel>
        </ResizableGroup>
      </ResizablePanel>
    </ResizableGroup>
  );
}
