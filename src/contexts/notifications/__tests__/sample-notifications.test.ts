import { InAppNotificationResponseSchema } from "@/shared";

import { markedRead } from "../sample-inbox";
import { sampleNotificationsAt } from "../sample-notifications";

const NOW = 1_800_000_000_000;

describe("sampleNotificationsAt", () => {
  it("is a valid inbox page, newest first, with the three newest unread", () => {
    const notices = sampleNotificationsAt(NOW);

    expect(notices.every((notice) => InAppNotificationResponseSchema.safeParse(notice).success)).toBe(true);
    const times = notices.map((notice) => notice.createdAt);
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(notices.map((notice) => notice.readAt === null)).toEqual([true, true, true, false, false, false]);
  });

  it("has a notice with a 4K photo and one with a PDF, and leaves the rest without a file", () => {
    const files = sampleNotificationsAt(NOW).flatMap((notice) =>
      notice.attachment === null ? [] : [notice.attachment]
    );

    expect(files.map((file) => [file.mimeType, file.width])).toEqual([
      ["image/webp", 3840],
      ["application/pdf", null],
    ]);
  });

  it("has one broadcast, with a full message and a sender to report", () => {
    const broadcasts = sampleNotificationsAt(NOW).filter((notice) => notice.broadcastId !== null);

    expect(broadcasts).toHaveLength(1);
    expect(broadcasts.at(0)).toMatchObject({ senderName: "Kopi & Co", category: "MARKETING" });
    expect(broadcasts.at(0)?.richBody).not.toBeNull();
  });
});

describe("markedRead", () => {
  it("marks only the chosen unread notices, at the given time, and keeps older read times", () => {
    const notices = sampleNotificationsAt(NOW);
    const ids = new Set(notices.map((notice) => notice.id));
    const later = NOW + 1;

    const read = markedRead(notices, ids, later);

    expect(read.map((notice) => notice.readAt)).toEqual([
      later,
      later,
      later,
      notices.at(3)?.readAt,
      notices.at(4)?.readAt,
      notices.at(5)?.readAt,
    ]);
    expect(markedRead(notices, new Set(), later)).toEqual(notices);
  });
});
