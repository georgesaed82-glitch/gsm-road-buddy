import { describe, expect, it } from "vitest";
import { INSTAGRAM_PROFILE_URL, isValidInstagramFollowers, resolveInstagramFollowers } from "./instagram";

describe("Instagram follower snapshot", () => {
  it("shows no number without an explicit manual value or a validated sync", () => {
    expect(resolveInstagramFollowers(undefined)).toBeUndefined();
    expect(resolveInstagramFollowers(null)).toBeUndefined();
    expect(INSTAGRAM_PROFILE_URL).toBe("https://www.instagram.com/gsm_driving_school_");
  });

  it("uses a saved nonnegative integer, including zero", () => {
    expect(resolveInstagramFollowers(8123)).toBe(8123);
    expect(resolveInstagramFollowers(0)).toBe(0);
  });

  it("rejects negative, fractional and non-number values", () => {
    for (const value of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "7500", true]) {
      expect(isValidInstagramFollowers(value)).toBe(false);
    }
    expect(isValidInstagramFollowers(7500)).toBe(true);
  });

  it("uses only the saved manual number, regardless of the linked profile", () => {
    expect(resolveInstagramFollowers(undefined)).toBeUndefined();
    expect(resolveInstagramFollowers(125)).toBe(125);
  });
});
