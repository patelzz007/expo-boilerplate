import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from "@/ui/components/frame";
import * as React from "react";
import { Text } from "react-native";

const TITLE = "Creative Portfolio";
const DESCRIPTION = "Showcasing visual art and design";

interface Panel {
  readonly heading: string | null;
  readonly text: string;
}

const PANELS: readonly Panel[] = [
  {
    heading: "Gallery View",
    text: "2XL radius provides a very soft, organic look suitable for creative portfolios and landing pages.",
  },
];

export function Frame17Example(): React.JSX.Element {
  return (
    <Frame radius="2xl">
      <FrameHeader>
        <FrameTitle>{TITLE}</FrameTitle>
        <FrameDescription>{DESCRIPTION}</FrameDescription>
      </FrameHeader>
      {PANELS.map((panel: Panel, position: number): React.JSX.Element => (
        <FramePanel key={`${String(position)}-${panel.text}`} className="gap-1">
          {panel.heading === null ? null : (
            <Text className="font-sans-semibold text-label text-foreground">{panel.heading}</Text>
          )}
          <Text className="font-sans text-label text-muted-foreground">{panel.text}</Text>
        </FramePanel>
      ))}
      <FrameFooter>
        <Text className="font-sans text-label text-muted-foreground">Browse 12 projects</Text>
      </FrameFooter>
    </Frame>
  );
}
