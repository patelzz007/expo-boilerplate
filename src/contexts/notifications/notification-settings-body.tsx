// The person's notification settings on the phone (the reference starter kit's ADR 070, 073). What
// reaches them is a tree: each kind of message is a checkbox (all of its channels, some, or none) with
// its channels hung under it on a guide line, one checkbox each. A channel kept on shows a lock and
// says why, one not available yet says what to do, and a channel a kind is never sent on is not shown.
// Then quiet hours and the digest, and offers per store. Every change shows the moment it is tapped and
// is saved on this phone behind it (use-notification-settings.ts): a failed save puts back what is stored
// and says so.

import {
  NotificationDigestFrequencySchema,
  isKindSwitchable,
  kindChannelChangesOf,
  kindCheckStateOf,
  preferenceCellStateOf,
  shownPreferenceCellsOf,
  type NotificationCategory,
  type NotificationChannel,
  type NotificationDigestFrequency,
  type NotificationPreferenceCell,
  type NotificationPreferenceRow,
  type NotificationPreferencesResponse,
  type NotificationSchedule,
  type NotificationTenantSetting,
} from "@/shared";
import * as React from "react";
import { Text, View } from "react-native";

import { AlertDialog } from "@/ui/components/alert-dialog";
import { Button } from "@/ui/components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";
import { Checkbox } from "@/ui/components/checkbox";
import { LoadingState } from "@/ui/components/empty";
import { Icon } from "@/ui/components/icon";
import { IconTile } from "@/ui/components/icon-tile";
import { SegmentedControl, type SegmentedOption } from "@/ui/components/segmented-control";
import { Separator } from "@/ui/components/separator";
import { Switch } from "@/ui/components/switch";
import { TreeBranch } from "@/ui/components/tree-branch";
import { categoryKindOf } from "./feed-model";
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  CHANNEL_LABELS,
  DIGEST_LABELS,
  NOTIFICATION_SETTINGS_COPY,
} from "./labels";
import {
  withDigest,
  withPlatformConsent,
  withQuietHours,
  withStoreConsent,
  withStoreLeft,
  withSwitch,
} from "./sample-preferences";
import { CHANNEL_ICONS, channelNoteOf } from "./settings-model";
import { useInstantChoice } from "./use-instant-choice";
import { type NotificationChoicesUpdate, useNotificationSettings } from "./use-notification-settings";

const MINUTES_PER_HOUR = 60;
const TIME_PART_WIDTH = 2;

/** A minute of the day as `HH:mm`. */
export function minuteToTime(minute: number): string {
  return `${String(Math.floor(minute / MINUTES_PER_HOUR)).padStart(TIME_PART_WIDTH, "0")}:${String(minute % MINUTES_PER_HOUR).padStart(TIME_PART_WIDTH, "0")}`;
}

const DIGEST_OPTIONS: readonly SegmentedOption<NotificationDigestFrequency>[] =
  NotificationDigestFrequencySchema.options.map((value) => ({
    value,
    label: DIGEST_LABELS[value],
  }));

type ChangeSettings = (update: NotificationChoicesUpdate) => void;

export function NotificationSettingsBody(): React.JSX.Element {
  const { preferences, change, commit, committing } = useNotificationSettings();
  if (preferences === null) {
    return <LoadingState label={NOTIFICATION_SETTINGS_COPY.description} />;
  }
  return (
    <View className="gap-4">
      <KindsCard preferences={preferences} change={change} />
      <ScheduleCard schedule={preferences.schedule} change={change} />
      <OffersCard preferences={preferences} change={change} commit={commit} committing={committing} />
    </View>
  );
}

interface SettingsCardProps {
  readonly change: ChangeSettings;
}

/** Leaving a store: asked first, answered when done. */
interface LeaveProps {
  readonly commit: (update: NotificationChoicesUpdate) => Promise<void>;
  readonly committing: boolean;
}

/** Turns `channels` of one kind on or off, in one save. */
type ChangeChannels = (
  category: NotificationCategory,
  channels: readonly NotificationChannel[],
  enabled: boolean
) => void;

function KindsCard({
  preferences,
  change,
}: SettingsCardProps & { readonly preferences: NotificationPreferencesResponse }): React.JSX.Element {
  const changeChannels = React.useCallback<ChangeChannels>(
    (category, channels, enabled): void => {
      if (channels.length > 0) {
        change((choices) => channels.reduce((next, channel) => withSwitch(next, category, channel, enabled), choices));
      }
    },
    [change]
  );
  return (
    // Full-bleed rows: the card's own padding moves to its header.
    <Card className="gap-0 overflow-hidden p-0">
      <CardHeader className="p-4">
        <CardTitle>{NOTIFICATION_SETTINGS_COPY.whatReachesYou}</CardTitle>
        <CardDescription>{NOTIFICATION_SETTINGS_COPY.whatReachesYouHint}</CardDescription>
      </CardHeader>
      <View>
        {preferences.categories.map((row): React.JSX.Element => (
          <React.Fragment key={row.category}>
            <Separator />
            <KindNode row={row} onChange={changeChannels} />
          </React.Fragment>
        ))}
      </View>
    </Card>
  );
}

interface KindNodeProps {
  readonly row: NotificationPreferenceRow;
  readonly onChange: ChangeChannels;
}

/**
 * One kind of message as a node of the tree: its own checkbox (all of its channels, some, or none; kept
 * on when none can change) and its symbol, then its channels hung under it, one checkbox each.
 */
function KindNode({ row, onChange }: KindNodeProps): React.JSX.Element {
  const kind = categoryKindOf(row.category);
  const checkState = kindCheckStateOf(row);
  const switchable = isKindSwitchable(row);
  // Nothing to change: kept on when every channel is on, faded otherwise.
  const kindLocked = !switchable && checkState === "all";
  const kindDisabled = !switchable && checkState !== "all";
  const title = CATEGORY_LABELS[row.category];
  const saveKind = React.useCallback(
    (enabled: boolean): void => {
      onChange(row.category, kindChannelChangesOf(row, enabled), enabled);
    },
    [onChange, row]
  );
  // The kind's box answers the tap at once (all on, or all off), before the save is queued.
  const kindChoice = useInstantChoice(row, checkState === "all", saveKind);
  // A pending choice is all or nothing: no dash until the setting has caught up.
  const kindIndeterminate = kindChoice.shown === (checkState === "all") && checkState === "some";
  return (
    <View className="px-4 py-2" testID={`notification-kind-${row.category}`}>
      <View className="flex-row items-center gap-3">
        <Checkbox
          label={title}
          description={CATEGORY_DESCRIPTIONS[row.category]}
          checked={kindChoice.shown}
          indeterminate={kindIndeterminate}
          onChange={kindChoice.choose}
          locked={kindLocked}
          disabled={kindDisabled}
          className="flex-1"
          testID={`notification-kind-${row.category}-checkbox`}
        />
        <IconTile icon={kind.icon} tone={kind.tone} size="sm" />
      </View>
      <TreeBranch accessibilityLabel={title} className="ml-3">
        {shownPreferenceCellsOf(row).map((cell): React.JSX.Element => (
          <ChannelNode key={cell.channel} category={row.category} cell={cell} onChange={onChange} />
        ))}
      </TreeBranch>
    </View>
  );
}

interface ChannelNodeProps {
  readonly category: NotificationCategory;
  readonly cell: NotificationPreferenceCell;
  readonly onChange: ChangeChannels;
}

/** One channel of a kind, a leaf of the tree: its checkbox and symbol on one row, then its subtitle, always (what it is, why it is kept on, or what to do to have it). */
function ChannelNode({ category, cell, onChange }: ChannelNodeProps): React.JSX.Element {
  const save = React.useCallback(
    (checked: boolean): void => {
      onChange(category, [cell.channel], checked);
    },
    [category, cell.channel, onChange]
  );
  const state = preferenceCellStateOf(cell);
  // Answers the tap at once, before the save is queued (use-instant-choice).
  const choice = useInstantChoice(cell, state === "on" || state === "locked", save);
  const note = channelNoteOf(category, cell);
  return (
    <View>
      <View className="flex-row items-center gap-2">
        <Checkbox
          label={CHANNEL_LABELS[cell.channel]}
          accessibilityHint={note}
          checked={choice.shown}
          onChange={choice.choose}
          locked={state === "locked"}
          disabled={state === "unavailable"}
          size="sm"
          className="flex-1"
          testID={`notification-channel-${category}-${cell.channel}`}
        />
        <Icon
          icon={CHANNEL_ICONS[cell.channel]}
          size="md"
          colorClassName={state === "unavailable" ? "accent-muted-foreground" : "accent-foreground"}
        />
      </View>
      {/* Under the label (box 20 + gap 10 = 30pt), so the row the guide points at stays one line. */}
      <Text className="-mt-1.5 pb-2 pl-7.5 font-sans text-body text-muted-foreground">{note}</Text>
    </View>
  );
}

function ScheduleCard({
  schedule,
  change,
}: SettingsCardProps & { readonly schedule: NotificationSchedule }): React.JSX.Element {
  const handleQuiet = React.useCallback(
    (quietHoursEnabled: boolean): void => {
      change((choices) => withQuietHours(choices, quietHoursEnabled));
    },
    [change]
  );
  const handleDigest = React.useCallback(
    (digestFrequency: NotificationDigestFrequency): void => {
      change((choices) => withDigest(choices, digestFrequency));
    },
    [change]
  );
  return (
    <Card title={NOTIFICATION_SETTINGS_COPY.quietAndDigest}>
      <View className="gap-4">
        <Switch
          label={NOTIFICATION_SETTINGS_COPY.quietHours}
          description={NOTIFICATION_SETTINGS_COPY.quietHoursHint(
            minuteToTime(schedule.quietStartMinute),
            minuteToTime(schedule.quietEndMinute),
            schedule.timeZone
          )}
          checked={schedule.quietHoursEnabled}
          onChange={handleQuiet}
        />
        <SegmentedControl<NotificationDigestFrequency>
          label={NOTIFICATION_SETTINGS_COPY.digest}
          options={DIGEST_OPTIONS}
          value={schedule.digestFrequency}
          onChange={handleDigest}
        />
      </View>
    </Card>
  );
}

function OffersCard({
  preferences,
  change,
  commit,
  committing,
}: SettingsCardProps & LeaveProps & { readonly preferences: NotificationPreferencesResponse }): React.JSX.Element {
  const handlePlatform = React.useCallback(
    (granted: boolean): void => {
      change((choices) => withPlatformConsent(choices, granted));
    },
    [change]
  );
  return (
    <Card title={NOTIFICATION_SETTINGS_COPY.offers} description={NOTIFICATION_SETTINGS_COPY.offersHint}>
      <View className="gap-3">
        <Switch
          label={NOTIFICATION_SETTINGS_COPY.platformConsent}
          checked={preferences.platformMarketingConsent}
          onChange={handlePlatform}
        />
        {preferences.tenants.length === 0 ? (
          <Text className="font-sans text-body text-muted-foreground">{NOTIFICATION_SETTINGS_COPY.noTenants}</Text>
        ) : (
          preferences.tenants.map((tenant): React.JSX.Element => (
            <React.Fragment key={tenant.tenantId}>
              <Separator />
              <TenantOffers tenant={tenant} change={change} commit={commit} committing={committing} />
            </React.Fragment>
          ))
        )}
      </View>
    </Card>
  );
}

/** One store the person claimed from: hear its offers or not, or leave it (asked first). A store they left says so. */
function TenantOffers({
  tenant,
  change,
  commit,
  committing,
}: SettingsCardProps & LeaveProps & { readonly tenant: NotificationTenantSetting }): React.JSX.Element {
  const [confirming, setConfirming] = React.useState(false);
  const handleConsent = React.useCallback(
    (granted: boolean): void => {
      change((choices) => withStoreConsent(choices, tenant.tenantId, granted));
    },
    [change, tenant.tenantId]
  );
  const handleAsk = React.useCallback((): void => {
    setConfirming(true);
  }, []);
  const handleCancel = React.useCallback((): void => {
    setConfirming(false);
  }, []);
  const handleLeave = React.useCallback((): void => {
    void commit((choices) => withStoreLeft(choices, tenant.tenantId)).finally((): void => {
      setConfirming(false);
    });
  }, [commit, tenant.tenantId]);
  if (tenant.left) {
    return (
      <View className="gap-0.5">
        <Text className="font-sans text-body-lg text-muted-foreground">{tenant.tenantName}</Text>
        <Text className="font-sans text-body text-muted-foreground">{NOTIFICATION_SETTINGS_COPY.leftTenant}</Text>
      </View>
    );
  }
  return (
    <View className="gap-1">
      <Switch
        label={tenant.tenantName}
        description={NOTIFICATION_SETTINGS_COPY.tenantConsent}
        checked={tenant.marketingConsent}
        onChange={handleConsent}
      />
      <Button
        label={NOTIFICATION_SETTINGS_COPY.leave}
        variant="ghost"
        size="sm"
        className="self-start"
        onPress={handleAsk}
        disabled={committing}
      />
      <AlertDialog
        visible={confirming}
        title={NOTIFICATION_SETTINGS_COPY.leaveTitle(tenant.tenantName)}
        description={NOTIFICATION_SETTINGS_COPY.leaveDescription}
        confirmLabel={NOTIFICATION_SETTINGS_COPY.leave}
        cancelLabel={NOTIFICATION_SETTINGS_COPY.cancel}
        onConfirm={handleLeave}
        onCancel={handleCancel}
        pending={committing}
        destructive
        testID={`leave-store-${tenant.tenantId}`}
      />
    </View>
  );
}
