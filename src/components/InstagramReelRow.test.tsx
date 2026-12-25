import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { InstagramReelRow } from "./InstagramReelRow";

const base = { reels: [], profileUrl: "https://www.instagram.com/gsm_driving_school_", handle: "@gsm_driving_school_" };

describe("Instagram follower display", () => {
  it("renders no follower line when there is no synced or manual count", () => {
    const html = renderToString(createElement(InstagramReelRow, base));
    expect(html).not.toContain('data-testid="instagram-followers"');
    expect(html).not.toContain("7,444");
  });

  it("labels an explicitly saved manual count inline", () => {
    const html = renderToString(createElement(InstagramReelRow, { ...base, followers: 7500 }));
    expect(html).toContain("7,500");
    expect(html).toContain("manual update");
    expect(html).toContain('data-source="manual"');
  });

  it("does not label a validated synced count as manual", () => {
    const html = renderToString(createElement(InstagramReelRow, {
      ...base,
      followers: 7501,
      followersSynced: true,
      followersCheckedAt: "2026-12-25T12:00:00.000Z",
    }));
    expect(html).toContain('data-source="synced"');
    expect(html).not.toContain("manual update");
  });
});
