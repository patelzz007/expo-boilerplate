import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from "@/ui/components/frame";
import * as React from "react";
import { Text } from "react-native";

const TITLE = "User Profile";
const DESCRIPTION = "Manage your personal account details";

interface Panel {
  readonly heading: string | null;
  readonly text: string;
}

const PANELS: readonly Panel[] = [
  {
    heading: "Account Security",
    text: "Default spacing is the standard for primary application content and main dialogs.",
  },
];

export function Frame11Example(): React.JSX.Element {
  return (
    <Frame>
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
        <Text className="font-sans text-label text-muted-foreground">Last login: Today at 4:30 PM</Text>
      </FrameFooter>
    </Frame>
  );
}
