// The inbox's sample data: the notices a typical person would have, built through the shared
// InAppNotificationResponseSchema so every row has exactly the shape the inbox renders. There is no
// backend: the list lives on this device, and reading or archiving a notice changes only this list.

import { Image } from "react-native";

import samplePhoto from "../../../assets/sample-photo.webp";
import sampleStatement from "../../../assets/sample-statement.pdf";

import {
  type InAppNotificationResponse,
  InAppNotificationResponseSchema,
  type NotificationAttachmentResponse,
  type RichTextDocument,
} from "@/shared";

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** A broadcast's full message, unfolded on demand in the inbox. */
const WEEKEND_MESSAGE: RichTextDocument = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Weekend specials" }] },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Half price lattes " },
        { type: "text", text: "all Saturday", marks: [{ type: "bold" }] },
        { type: "text", text: ", at every store." },
      ],
    },
    {
      type: "bulletList",
      content: [
        {
          type: "listItem",
          content: [{ type: "paragraph", content: [{ type: "text", text: "Any size, hot or iced" }] }],
        },
        {
          type: "listItem",
          content: [{ type: "paragraph", content: [{ type: "text", text: "Show the code at the counter" }] }],
        },
      ],
    },
    { type: "codeBlock", content: [{ type: "text", text: "LATTE50" }] },
  ],
};

/** A bundled file's address, as the sample inbox hands it to the viewers. */
function bundledUrlOf(asset: number): string {
  return Image.resolveAssetSource(asset)?.uri ?? "";
}

/** A 4K photo by Karl Fredrickson, under the Unsplash License (unsplash.com/photos/TYIzeCiZ_60). */
const SAMPLE_PHOTO_URL = bundledUrlOf(samplePhoto);
const SAMPLE_PHOTO: NotificationAttachmentResponse = {
  name: "sample-photo.webp",
  mimeType: "image/webp",
  sizeBytes: 1_167_864,
  width: 3840,
  height: 2160,
  url: SAMPLE_PHOTO_URL,
  previewUrl: SAMPLE_PHOTO_URL,
};
const SAMPLE_STATEMENT: NotificationAttachmentResponse = {
  name: "october-statement.pdf",
  mimeType: "application/pdf",
  sizeBytes: 24_012,
  width: null,
  height: null,
  url: bundledUrlOf(sampleStatement),
  previewUrl: null,
};

interface SampleNotice {
  readonly id: string;
  readonly typeKey: string;
  readonly category: InAppNotificationResponse["category"];
  readonly title: string;
  readonly body: string;
  readonly richBody: RichTextDocument | null;
  readonly senderName: string | null;
  readonly broadcastId: string | null;
  /** A file sent with it, bundled with the app (the starter kit's API serves real ones). */
  readonly attachment?: NotificationAttachmentResponse;
  /** How long ago it arrived. */
  readonly agoMs: number;
  /** Read already (an older notice). */
  readonly read: boolean;
}

const SAMPLE_NOTICES: readonly SampleNotice[] = [
  {
    id: "0193f2c4-0000-7000-8000-0000000000a1",
    typeKey: "broadcasts.message",
    category: "MARKETING",
    title: "Weekend specials",
    body: "Half price lattes all Saturday, at every store.",
    richBody: WEEKEND_MESSAGE,
    senderName: "Kopi & Co",
    broadcastId: "0193f2c4-0000-7000-8000-0000000000b1",
    agoMs: 25 * MINUTE_MS,
    read: false,
  },
  {
    id: "0193f2c4-0000-7000-8000-0000000000a5",
    typeKey: "notifications.showcase",
    category: "ACCOUNT",
    title: "Fresh from the kitchen",
    body: "A first look at this week's special. Tap the photo to see it in full 4K.",
    richBody: null,
    senderName: null,
    broadcastId: null,
    attachment: SAMPLE_PHOTO,
    agoMs: 40 * MINUTE_MS,
    read: false,
  },
  {
    id: "0193f2c4-0000-7000-8000-0000000000a2",
    typeKey: "security.new-sign-in",
    category: "SECURITY",
    title: "New sign-in to your account",
    body: "Chrome on macOS signed in from Kuala Lumpur, Malaysia. If this wasn't you, change your password.",
    richBody: null,
    senderName: null,
    broadcastId: null,
    agoMs: 2 * HOUR_MS,
    read: false,
  },
  {
    id: "0193f2c4-0000-7000-8000-0000000000a6",
    typeKey: "notifications.showcase",
    category: "ACCOUNT",
    title: "Your October statement",
    body: "Your points for October are ready. The statement is attached as a PDF.",
    richBody: null,
    senderName: null,
    broadcastId: null,
    attachment: SAMPLE_STATEMENT,
    agoMs: 5 * HOUR_MS,
    read: true,
  },
  {
    id: "0193f2c4-0000-7000-8000-0000000000a3",
    typeKey: "notifications.test",
    category: "ACCOUNT",
    title: "Test notification",
    body: "Sent from the notification catalog.",
    richBody: null,
    senderName: null,
    broadcastId: null,
    agoMs: DAY_MS,
    read: true,
  },
  {
    id: "0193f2c4-0000-7000-8000-0000000000a4",
    typeKey: "security.password-changed",
    category: "SECURITY",
    title: "Your password was changed",
    body: "If you didn't change it, reset your password now.",
    richBody: null,
    senderName: null,
    broadcastId: null,
    agoMs: 3 * DAY_MS,
    read: true,
  },
];

/** The sample inbox at `nowMs`, newest first. */
export function sampleNotificationsAt(nowMs: number): readonly InAppNotificationResponse[] {
  return SAMPLE_NOTICES.map((notice: SampleNotice): InAppNotificationResponse =>
    InAppNotificationResponseSchema.parse({
      id: notice.id,
      typeKey: notice.typeKey,
      category: notice.category,
      surface: "CUSTOMER",
      title: notice.title,
      body: notice.body,
      richBody: notice.richBody,
      link: null,
      icon: null,
      senderName: notice.senderName,
      senderLogoUrl: null,
      attachment: notice.attachment ?? null,
      groupCount: 1,
      broadcastId: notice.broadcastId,
      readAt: notice.read ? nowMs - notice.agoMs : null,
      archivedAt: null,
      createdAt: nowMs - notice.agoMs,
      updatedAt: nowMs - notice.agoMs,
      isDeleted: false,
      deletedAt: null,
    })
  );
}
