import { ResizableGroup, ResizablePanel } from "@/ui/components/resizable";
import { itemAt } from "@/ui/lib/array";
import * as React from "react";
import { Text, View } from "react-native";

const INITIAL: readonly number[] = [40, 60];
/** Each panel's place in the group's sizes. */
const LEFT = 0;
const RIGHT = 1;

function Readout({ name, size }: { readonly name: string; readonly size: number }): React.JSX.Element {
  return (
    <View className="flex-1 items-center justify-center gap-1 p-4">
      <Text className="font-sans-semibold text-body text-foreground">{name}</Text>
      <Text className="font-mono text-body text-muted-foreground tabular-nums">{`${size.toFixed(0)}%`}</Text>
    </View>
  );
}

export function Resizable10Example(): React.JSX.Element {
  const [sizes, setSizes] = React.useState<readonly number[]>(INITIAL);
  return (
    <ResizableGroup sizes={sizes} onSizesChange={setSizes} variant="outline" className="h-48">
      <ResizablePanel>
        <Readout name="Left" size={itemAt(sizes, LEFT, 0)} />
      </ResizablePanel>
      <ResizablePanel>
        <Readout name="Right" size={itemAt(sizes, RIGHT, 0)} />
      </ResizablePanel>
    </ResizableGroup>
  );
}
