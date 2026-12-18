import { describe, expect, it } from "vitest";
import { safeProfileUrl } from "./social-profile";
const fallback = "https://www.instagram.com/gsm_driving_school_";
describe("public social profile safety", () => {
  it("keeps valid configured profiles", () => {
    const configured = "https://www.instagram.com/another_confirmed_profile/";
    expect(safeProfileUrl(configured, fallback)).toBe(configured);
  });
  it("uses the confirmed profile for invalid saved text", () => {
    for (const value of ["", "www.instagram.com/gsm_driving_school_", "not a URL", "javascript:alert(1)", "http://www.instagram.com/gsm_driving_school_", "https://example.com/profile"])
      expect(safeProfileUrl(value, fallback)).toBe(fallback);
  });
});
