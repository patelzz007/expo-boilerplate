// ============================================
// Appearance (§10.9) — System / Light / Dark / Nord, applied and saved. Choosing one applies
// it on the tap itself: the radio and every colour change in the same frame, then the toast says so
// (enhancement 6.7: instant, with no photo-and-fade step in between).
// ============================================

import * as React from "react";

import { Card } from "@/ui/components/card";
import { RadioGroup } from "@/ui/components/radio-group";
import { Screen } from "../../../components/screen";
import { useDrawerStyle, usePreferencesCommands, useThemePreference } from "../../../features/preferences/facade";
import { DRAWER_STYLE_OPTIONS, PREFERENCE_MESSAGES, THEME_OPTIONS } from "../../../features/preferences/labels";
import { useToast } from "../../../features/toast/facade";
import type { DrawerStyle, ThemePreference } from "../../../lib/secure-store";

export default function AppearanceScreen(): React.JSX.Element {
  const theme = useThemePreference();
  const drawerStyle = useDrawerStyle();
  const { drawerStyleChanged, themeChanged } = usePreferencesCommands();
  const toast = useToast();
  const changeTheme = React.useCallback(
    (next: ThemePreference): void => {
      if (next === theme) {
        return;
      }
      // Applied at once (the store applies the theme as it records it): the dot and the colours move together.
      themeChanged(next);
      toast.success(PREFERENCE_MESSAGES.themeChanged(next));
    },
    [theme, themeChanged, toast]
  );
  const changeDrawerStyle = React.useCallback(
    (next: DrawerStyle): void => {
      if (next === drawerStyle) {
        return;
      }
      drawerStyleChanged(next);
      toast.success(PREFERENCE_MESSAGES.drawerStyleChanged(next));
    },
    [drawerStyle, drawerStyleChanged, toast]
  );
  return (
    <Screen description="Choose how the app looks on this device.">
      <Card>
        <RadioGroup label="Theme" options={THEME_OPTIONS} value={theme} onChange={changeTheme} />
      </Card>
      <Card>
        <RadioGroup label="Side menu" options={DRAWER_STYLE_OPTIONS} value={drawerStyle} onChange={changeDrawerStyle} />
      </Card>
    </Screen>
  );
}
