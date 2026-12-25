import { describe, expect, it } from "vitest";
import { GEORGE_AVAILABILITY, LESSON_HOURS, LESSON_HOURS_TEXT, OPENING_HOURS_BY_DAY, WHATSAPP_REPLY_NOTE, whatsappLink } from "./business";

describe("regular business hours", () => {
  it("are Mon–Thu 09:30–18:00, Fri 08:30–18:00, Sat 09:00–16:30, Sun closed", () => {
    expect(OPENING_HOURS_BY_DAY).toEqual({
      mon: "09:30 – 18:00",
      tue: "09:30 – 18:00",
      wed: "09:30 – 18:00",
      thu: "09:30 – 18:00",
      fri: "08:30 – 18:00",
      sat: "09:00 – 16:30",
      sun: "Closed",
    });
    expect(LESSON_HOURS_TEXT).toBe("Mon–Thu 09:30–18:00, Fri 08:30–18:00, Sat 09:00–16:30, Sun closed");
  });

  it("publishes the same hours in structured data, with no Sunday", () => {
    const byDay = Object.fromEntries(LESSON_HOURS.flatMap((h) => h.days.map((d) => [d, `${h.opens}-${h.closes}`])));
    expect(byDay).toEqual({
      Monday: "09:30-18:00",
      Tuesday: "09:30-18:00",
      Wednesday: "09:30-18:00",
      Thursday: "09:30-18:00",
      Friday: "08:30-18:00",
      Saturday: "09:00-16:30",
    });
  });

  it("separates WhatsApp messages at any time from reply hours", () => {
    expect(WHATSAPP_REPLY_NOTE).toMatch(/any time/);
    expect(WHATSAPP_REPLY_NOTE).toMatch(/reply during our regular hours/);
    expect(whatsappLink()).toBe("https://wa.me/447961585231");
    expect(whatsappLink("Hi & hello")).toBe("https://wa.me/447961585231?text=Hi%20%26%20hello");
  });

  it("keeps George's own teaching schedule unchanged", () => {
    expect(GEORGE_AVAILABILITY).toContain("Monday to Thursday, 09:30–18:00");
  });
});
