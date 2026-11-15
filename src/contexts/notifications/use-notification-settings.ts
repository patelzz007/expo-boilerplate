// The person's notification settings on this phone: read once from Secure Store, and every change
// saved on it — the same "saved as you go" the reference starter kit does against its API
// (its use-preference-saves). A change shows the moment it is tapped and is saved behind it. While
// several saves are in flight, each one writes the choices as they stood after its own tap, so the last
// to start holds every tap; once the last save settles, a failure among them puts back what is stored
// and says so. Leaving a store is asked first and answered when done: it has its own feedback.

import type { NotificationPreferencesResponse } from "@/shared";
import * as React from "react";

import { useToast } from "../../features/toast/facade";
import {
  type NotificationSettingsChoices,
  readSecureValueOrDefault,
  SECURE_STORE_ENTRIES,
  writeSecureValue,
} from "../../lib/secure-store";
import { NOTIFICATION_SETTINGS_COPY } from "./labels";
import { DEFAULT_NOTIFICATION_SETTINGS, preferencesOf } from "./sample-preferences";

/** One change to the saved choices. */
export type NotificationChoicesUpdate = (choices: NotificationSettingsChoices) => NotificationSettingsChoices;

export interface NotificationSettingsState {
  /** The matrix, schedule and offers; null while the saved choices are read. */
  readonly preferences: NotificationPreferencesResponse | null;
  /** Shows a change at once and saves it behind it (the checkboxes, switches and digest). */
  readonly change: (update: NotificationChoicesUpdate) => void;
  /** Saves a change the person was asked about first, and says when it is done (leaving a store). */
  readonly commit: (update: NotificationChoicesUpdate) => Promise<void>;
  /** A `commit` is being saved. */
  readonly committing: boolean;
}

function readStoredChoices(): Promise<NotificationSettingsChoices> {
  return readSecureValueOrDefault(SECURE_STORE_ENTRIES.notificationSettings, DEFAULT_NOTIFICATION_SETTINGS);
}

export function useNotificationSettings(): NotificationSettingsState {
  const toast = useToast();
  const [choices, setChoices] = React.useState<NotificationSettingsChoices | null>(null);
  const [committing, setCommitting] = React.useState(false);
  // The choices as of the last tap, read by the next one before the screen has re-rendered.
  const latest = React.useRef<NotificationSettingsChoices | null>(null);
  const inFlight = React.useRef(0);
  const failed = React.useRef(false);

  const show = React.useCallback((next: NotificationSettingsChoices): void => {
    latest.current = next;
    setChoices(next);
  }, []);

  React.useEffect((): (() => void) => {
    let active = true;
    void readStoredChoices().then((stored: NotificationSettingsChoices): void => {
      if (active) {
        show(stored);
      }
    });
    return (): void => {
      active = false;
    };
  }, [show]);

  /** Shows and saves one change; true when it was saved. */
  const save = React.useCallback(
    async (update: NotificationChoicesUpdate): Promise<boolean> => {
      const current = latest.current;
      if (current === null) {
        return false;
      }
      const next = update(current);
      show(next);
      inFlight.current += 1;
      let saved = true;
      try {
        await writeSecureValue(SECURE_STORE_ENTRIES.notificationSettings, next);
      } catch {
        saved = false;
        failed.current = true;
      }
      inFlight.current -= 1;
      if (inFlight.current === 0 && failed.current) {
        // Not saved: the screen goes back to what is stored.
        failed.current = false;
        show(await readStoredChoices());
        toast.error(NOTIFICATION_SETTINGS_COPY.saveFailed);
      }
      return saved;
    },
    [show, toast]
  );

  const change = React.useCallback(
    (update: NotificationChoicesUpdate): void => {
      void save(update);
    },
    [save]
  );

  const commit = React.useCallback(
    async (update: NotificationChoicesUpdate): Promise<void> => {
      setCommitting(true);
      const saved = await save(update);
      setCommitting(false);
      if (saved) {
        toast.success(NOTIFICATION_SETTINGS_COPY.saved);
      }
    },
    [save, toast]
  );

  const preferences = React.useMemo(
    (): NotificationPreferencesResponse | null => (choices === null ? null : preferencesOf(choices)),
    [choices]
  );
  return { preferences, change, commit, committing };
}
