import { Progress } from "@/ui/components/progress";
import { Rating } from "@/ui/components/rating";
import * as React from "react";
import { Text, View } from "react-native";

interface Share {
  readonly stars: number;
  readonly share: number;
}

/** Each star count's share of the reviews, in percent. */
const BREAKDOWN: readonly Share[] = [
  { stars: 5, share: 72 },
  { stars: 4, share: 18 },
  { stars: 3, share: 6 },
  { stars: 2, share: 2 },
  { stars: 1, share: 2 },
];

export function Rating6Example(): React.JSX.Element {
  return (
    <View className="flex-row gap-6">
      <View className="items-start gap-1">
        <Text className="font-sans-bold text-display text-foreground tabular-nums">4.6</Text>
        <Rating value={4.6} size="sm" />
        <Text className="font-sans text-caption text-muted-foreground">1,284 reviews</Text>
      </View>
      <View className="flex-1 justify-center gap-1.5">
        {BREAKDOWN.map(({ stars, share }: Share): React.JSX.Element => (
          <View key={stars} className="flex-row items-center gap-2">
            <Text className="w-3 font-sans text-caption text-muted-foreground">{String(stars)}</Text>
            <Progress value={share} accessibilityLabel={`${String(stars)} stars`} className="flex-1" />
          </View>
        ))}
      </View>
    </View>
  );
}
