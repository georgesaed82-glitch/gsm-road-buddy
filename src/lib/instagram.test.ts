import { describe, expect, it } from "vitest";
import {
  DEFAULT_INSTAGRAM_FOLLOWERS,
  INSTAGRAM_PROFILE_URL,
  isValidInstagramFollowers,
  resolveInstagramFollowers,
} from "./instagram";

describe("Instagram follower snapshot", () => {
  it("defaults to George's confirmed 18 December 2026 figure for the GSM account", () => {
    expect(DEFAULT_INSTAGRAM_FOLLOWERS).toBe(7444);
    expect(resolveInstagramFollowers(undefined, INSTAGRAM_PROFILE_URL)).toBe(7444);
    expect(resolveInstagramFollowers(null)).toBe(7444);
    expect(new Intl.NumberFormat("en-GB").format(DEFAULT_INSTAGRAM_FOLLOWERS)).toBe("7,444");
  });

  it("uses a saved nonnegative integer, including zero", () => {
    expect(resolveInstagramFollowers(8123)).toBe(8123);
    expect(resolveInstagramFollowers(0)).toBe(0);
  });

  it("rejects negative, fractional and non-number values", () => {
    for (const value of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "7444", true]) {
      expect(isValidInstagramFollowers(value)).toBe(false);
    }
    expect(isValidInstagramFollowers(7444)).toBe(true);
  });

  it("does not attribute GSM's default to a different Instagram account", () => {
    expect(resolveInstagramFollowers(undefined, "https://www.instagram.com/another_profile/")).toBeUndefined();
    expect(resolveInstagramFollowers(125, "https://www.instagram.com/another_profile/")).toBe(125);
  });
});
