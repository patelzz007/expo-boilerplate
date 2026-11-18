import { Button } from "@/ui/components/button";
import { Sheet } from "@/ui/components/sheet";
import { TextField } from "@/ui/components/text-field";
import * as React from "react";

export function Sheet2Example(): React.JSX.Element {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("Pedro Duarte");
  const [username, setUsername] = React.useState("@peduarte");
  const show = React.useCallback((): void => {
    setOpen(true);
  }, []);
  const hide = React.useCallback((): void => {
    setOpen(false);
  }, []);
  const footer = (
    <>
      <Button label="Save changes" onPress={hide} />
      <Button label="Cancel" variant="outline" onPress={hide} />
    </>
  );
  return (
    <>
      <Button label="Open sheet" variant="outline" onPress={show} />
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Edit profile"
        description="Make changes to your profile here. Save when you're done."
        footer={footer}
        showCloseButton={false}>
        <TextField label="Name" value={name} onChange={setName} />
        <TextField label="Username" value={username} onChange={setUsername} autoCapitalize="none" />
      </Sheet>
    </>
  );
}
