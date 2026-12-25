import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WEBSITE_ASSISTANT_PROMPT as prompt } from "./website-assistant";
import { GEORGE_AVAILABILITY, LESSON_HOURS_TEXT, LESSON_TERMS, TEAM_PRICE_SUMMARY } from "./business";
import { publicAreas } from "@/data/areas";
import { INSTAGRAM_PROFILE_URL } from "./instagram";
import { TIKTOK_PROFILE_URL } from "./tiktok";

describe("existing website assistant instructions", () => {
  it("uses published George automatic rates only when asked and distinguishes Saturday and the team", () => {
    expect(prompt).toContain("ONLY when asked about prices");
    expect(prompt).toContain("Weekdays: £70 per hour");
    expect(prompt).toContain("Weekday package: £780 for 12 hours");
    expect(prompt).toContain("equivalent to £65 per hour");
    expect(prompt).toContain("Saturday: £80 per hour");
    expect(prompt).toContain("Saturday package: £900 for 12 hours");
    expect(prompt).toContain("equivalent to £75 per hour");
    expect(prompt).toContain(TEAM_PRICE_SUMMARY);
    expect(prompt).toContain("start from £45 per hour, depending on the instructor");
    expect(prompt).toContain("Manual and individual instructor rates are confirmed on enquiry");
    expect(prompt).toContain("Never quote or estimate a specific other instructor's rates");
    expect(prompt).toContain("internal link /pricing");
    expect(prompt).not.toContain("Do NOT quote specific prices");
  });

  it("uses shared hours, separate teaching schedule and lesson terms", () => {
    expect(prompt).toContain(`Europe/London): ${LESSON_HOURS_TEXT}`);
    expect(prompt).toContain(GEORGE_AVAILABILITY);
    for (const term of LESSON_TERMS) expect(prompt).toContain(term);
    expect(prompt).toContain("WhatsApp messages can be sent at any time");
    expect(prompt).toContain("replies are sent during regular business hours");
  });

  it("includes all public coverage and only the official social and enquiry links", () => {
    for (const a of publicAreas) expect(prompt).toContain(`${a.area} (${a.postcode})`);
    for (const link of [INSTAGRAM_PROFILE_URL, TIKTOK_PROFILE_URL, "https://wa.me/447961585231", "https://www.gsmdrivingschool.com/youtube"]) {
      expect(prompt).toContain(link);
    }
    expect(prompt).not.toMatch(/youtube\.com|instagram\.com\/gsm\.drivingschool/);
  });

  it("keeps booking and sensitive information out of the assistant", () => {
    expect(prompt).toContain("Never imply real-time availability");
    expect(prompt).toContain("You cannot check lesson slots, take, confirm, change or cancel a booking");
    expect(prompt).toContain("An enquiry is not a booking");
    expect(prompt).toContain("invite the learner to send their own enquiry");
    expect(prompt).toContain("Do not request sensitive information");
    expect(prompt).toContain("Do not claim to have sent a message or acted on their behalf");
    expect(prompt).not.toMatch(/collect name|gather the details|Booking help/);
  });

  it("supplies these instructions to the existing chat without changing its model call", () => {
    const route = readFileSync(new URL("../routes/api/chat.ts", import.meta.url), "utf8");
    expect(route).toContain('{ role: "system", content: WEBSITE_ASSISTANT_PROMPT }');
    expect(route).toContain('model: "google/gemini-3-flash-preview"');
  });
});