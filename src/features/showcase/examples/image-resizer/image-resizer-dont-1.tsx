import type { ImageSize } from "@/shared";
import { ImageResizer } from "@/ui/components/image-resizer";
import * as React from "react";

const PHOTO = "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=800&q=80";

export function ImageResizerDont1Example(): React.JSX.Element {
  const [size, setSize] = React.useState<ImageSize>({ width: 300, height: 80 });
  return (
    <ImageResizer
      uri={PHOTO}
      alt="A laptop on a desk, stretched"
      value={size}
      onChange={setSize}
      fit="fill"
      maxWidth={320}
    />
  );
}
