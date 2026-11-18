import { Frame, FrameHeader, FramePanel, FrameTitle } from "@/ui/components/frame";
import * as React from "react";
import { Text } from "react-native";
const TITLE = "Billing";

interface Panel {
  readonly heading: string | null;
  readonly text: string;
}

const PANELS: readonly Panel[] = [
  { heading: "Plan", text: "Pro, renews on 1 December." },
  { heading: "Payment method", text: "Visa ending 4242." },
];

export function FrameDo1Example(): React.JSX.Element {
  return (
    <Frame>
      <FrameHeader>
        <FrameTitle>{TITLE}</FrameTitle>
      </FrameHeader>
      {PANELS.map((panel: Panel, position: number): React.JSX.Element => (
        <FramePanel key={`${String(position)}-${panel.text}`} className="gap-1">
          {panel.heading === null ? null : (
            <Text className="font-sans-semibold text-label text-foreground">{panel.heading}</Text>
          )}
          <Text className="font-sans text-label text-muted-foreground">{panel.text}</Text>
        </FramePanel>
      ))}
    </Frame>
  );
}
