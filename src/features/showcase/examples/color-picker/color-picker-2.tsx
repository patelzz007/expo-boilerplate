import { ColorPickerField } from "@/ui/components/color-picker";
import * as React from "react";

export function ColorPicker2Example(): React.JSX.Element {
  const [color, setColor] = React.useState<string>("#3b82f6");
  return <ColorPickerField label="Colour" value={color} onChange={setColor} />;
}
