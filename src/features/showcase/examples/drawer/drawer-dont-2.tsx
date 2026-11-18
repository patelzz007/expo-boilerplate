import { Button } from "@/ui/components/button";
import { Drawer } from "@/ui/components/sheet";
import { TextField } from "@/ui/components/text-field";
import * as React from "react";

const FIELDS: readonly string[] = ["Name", "Card number", "Expiry", "CVC", "Address", "City", "Postcode", "Country"];

export function DrawerDont2Example(): React.JSX.Element {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState("");
  const show = React.useCallback((): void => {
    setOpen(true);
  }, []);
  const hide = React.useCallback((): void => {
    setOpen(false);
  }, []);
  return (
    <>
      <Button label="Checkout" variant="outline" onPress={show} />
      <Drawer open={open} onOpenChange={setOpen} title="Checkout" side="left">
        {FIELDS.map((field: string): React.JSX.Element => (
          <TextField key={field} label={field} value={value} onChange={setValue} />
        ))}
        <Button label="Pay" onPress={hide} />
      </Drawer>
    </>
  );
}
