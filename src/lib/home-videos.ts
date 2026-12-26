import { GSM_VIDEO_SLOTS, GSM_VERIFIED_VIDEO_SNAPSHOT, type GsmVideoSlot } from "./gsm-videos";

/** Only the owner's six are eligible. A newer verified figure replaces the dated official snapshot, even if it decreases. */
export function selectHomeVideoSlots(views: Readonly<Record<string, number>> = {}, slots: readonly GsmVideoSlot[] = GSM_VIDEO_SLOTS): GsmVideoSlot[] {
  const snapshot: Readonly<Record<string, { views: number }>> = GSM_VERIFIED_VIDEO_SNAPSHOT.posts;
  const count = (slot: GsmVideoSlot) => {
    if (slot.kind !== "video") return -1;
    const fresh = views[slot.video.id];
    return typeof fresh === "number" && Number.isSafeInteger(fresh) && fresh >= 0 ? fresh : snapshot[slot.video.id]?.views ?? -1;
  };
  return slots.filter((slot) => slot.kind === "video" && count(slot) >= 0).sort((a, b) => count(b) - count(a)).slice(0, 3);
}

export const HOME_VIDEO_SLOTS = selectHomeVideoSlots();
