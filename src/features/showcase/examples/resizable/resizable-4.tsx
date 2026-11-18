import { ResizableGroup, ResizablePanel } from "@/ui/components/resizable";
import * as React from "react";
import { Text, View } from "react-native";

const ONE = "One";
const TWO = "Two";
const THREE = "Three";
const INNER: readonly number[] = [25, 75];
export function Resizable4Example(): React.JSX.Element {
  return (
    <ResizableGroup handle="grip" variant="outline" className="h-64">
      <ResizablePanel>
        <View className="flex-1 items-center justify-center p-4">
          <Text className="font-sans-semibold text-body text-foreground">{ONE}</Text>
        </View>
      </ResizablePanel>
      <ResizablePanel>
        <ResizableGroup direction="vertical" defaultSizes={INNER} handle="grip" className="flex-1">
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
