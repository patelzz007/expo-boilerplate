import { cn } from "@/ui/lib/cn";
import { TimelineRailItem } from "@/ui/components/timeline-rail";
import * as React from "react";
import { Text, View } from "react-native";

interface Entry {
  readonly key: string;
  readonly date: string;
  readonly title: string;
  readonly text: string;
  readonly done: boolean;
}

const ENTRIES: readonly Entry[] = [
  { key: "plan", date: "Mar 2026", title: "Planning", text: "Scope and goals agreed with the team.", done: true },
  { key: "build", date: "Jun 2026", title: "Building", text: "The first release is built and tested.", done: true },
  { key: "launch", date: "Sep 2026", title: "Launch", text: "Public release and announcement.", done: false },
];
export function Timeline2Example(): React.JSX.Element {
  return (
    <View>
      {ENTRIES.map((entry: Entry, index: number): React.JSX.Element => (
        <TimelineRailItem
          key={entry.key}
          node={
            <View
              className={cn(
                "mt-1 size-3 rounded-full border-2",
                entry.done ? "border-primary bg-primary" : "border-border bg-card"
              )}
            />
          }
          isLast={index === ENTRIES.length - 1}>
          <View className="flex-row gap-3">
            <Text className="w-20 text-right font-sans text-caption text-muted-foreground">{entry.date}</Text>
            <View className="flex-1 gap-0.5">
              <Text className="font-sans-semibold text-body text-foreground">{entry.title}</Text>
              <Text className="font-sans text-body text-muted-foreground">{entry.text}</Text>
            </View>
          </View>
        </TimelineRailItem>
      ))}
    </View>
  );
}
