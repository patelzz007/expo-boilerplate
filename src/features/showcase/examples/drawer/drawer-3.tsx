import { Button } from "@/ui/components/button";
import { Drawer } from "@/ui/components/sheet";
import { Text } from "react-native";
import * as React from "react";

const BODY = "Swipe left to close. A tap outside closes it too.";

export function Drawer3Example(): React.JSX.Element {
  const [open, setOpen] = React.useState(false);
  const show = React.useCallback((): void => {
    setOpen(true);
  }, []);
  return (
    <>
      <Button label="Open from the left" variant="outline" onPress={show} />
      <Drawer open={open} onOpenChange={setOpen} side="left" title="Notifications">
        <Text className="font-sans text-body text-muted-foreground">{BODY}</Text>
      </Drawer>
    </>
  );
}
