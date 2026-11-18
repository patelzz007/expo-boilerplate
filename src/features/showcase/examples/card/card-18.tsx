import { Card } from "@/ui/components/card";
import { Icon } from "@/ui/components/icon";
import { TextLink } from "@/ui/components/text-link";
import BookOpenIcon from "lucide-react-native/icons/book-open";
import * as React from "react";
import { Text, View } from "react-native";

import { ignorePress } from "../example-support";

export function Card18Example(): React.JSX.Element {
  return (
    <Card className="gap-0 p-0">
      <View className="flex-row items-center gap-2 border-b border-border px-4 py-3">
        <Icon icon={BookOpenIcon} size="sm" colorClassName="accent-muted-foreground" />
        <Text className="font-sans-medium text-label text-foreground">Documentation</Text>
      </View>
      <View className="gap-3 p-4">
        <Text className="font-sans text-label text-muted-foreground">
          Find guides, API references, and examples to integrate with our platform.
        </Text>
        <TextLink label="View docs" size="sm" onPress={ignorePress} className="justify-start" />
      </View>
    </Card>
  );
}
