import { Button } from "@/ui/components/button";
import { Card, CardContent, CardFooter } from "@/ui/components/card";
import * as React from "react";
import { Text } from "react-native";

import { ignorePress } from "../example-support";

// Four equal buttons: nothing says which one the card is for.
export function CardDont2Example(): React.JSX.Element {
  return (
    <Card title="Invite your team">
      <CardContent>
        <Text className="font-sans text-label text-muted-foreground">Projects move faster with more hands.</Text>
      </CardContent>
      <CardFooter className="flex-wrap">
        <Button label="Invite" onPress={ignorePress} />
        <Button label="Share" onPress={ignorePress} />
        <Button label="Export" onPress={ignorePress} />
        <Button label="Settings" onPress={ignorePress} />
      </CardFooter>
    </Card>
  );
}
