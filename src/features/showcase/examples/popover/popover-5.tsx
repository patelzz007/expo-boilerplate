import { Button } from "@/ui/components/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { Popover } from "@/ui/components/popover";
import * as React from "react";
import { Text, View } from "react-native";

import { ignorePress } from "../example-support";

const TITLE = "Share project";
const DESCRIPTION = "Anyone with the link can view it.";

const CONTENT = (
  <View className="gap-1">
    <Text className="font-sans-semibold text-body-lg text-foreground">Dimensions</Text>
    <Text className="font-sans text-body text-muted-foreground">Set the dimensions for the layer.</Text>
  </View>
);

export function Popover5Example(): React.JSX.Element {
  const [open, setOpen] = React.useState(false);
  const show = React.useCallback((): void => {
    setOpen(true);
  }, []);
  return (
    <>
      <Button label="Open dialog" variant="outline" onPress={show} />
      <Dialog open={open} onOpenChange={setOpen} showCloseButton>
        <DialogHeader>
          <DialogTitle>{TITLE}</DialogTitle>
          <DialogDescription>{DESCRIPTION}</DialogDescription>
        </DialogHeader>
        <Popover content={CONTENT} accessibilityLabel="Dimensions">
          <Button label="Open popover" variant="outline" onPress={ignorePress} />
        </Popover>
      </Dialog>
    </>
  );
}
