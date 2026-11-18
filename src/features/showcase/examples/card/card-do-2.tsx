import { Button } from "@/ui/components/button";
import { Card, CardContent, CardFooter } from "@/ui/components/card";
import * as React from "react";
import { Text } from "react-native";

import { ignorePress } from "../example-support";

export function CardDo2Example(): React.JSX.Element {
  return (
    <Card title="Invite your team">
      <CardContent>
        <Text className="font-sans text-label text-muted-foreground">Projects move faster with more hands.</Text>
      </CardContent>
      <CardFooter>
        <Button label="Invite people" onPress={ignorePress} className="flex-1" />
      </CardFooter>
    </Card>
  );
}
