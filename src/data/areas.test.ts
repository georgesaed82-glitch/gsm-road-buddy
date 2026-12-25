import { describe, expect, it } from "vitest";
import { areaEnquiryMessage, publicAreas } from "./areas";

const NEW = ["south-kensington", "paddington", "queensway", "ladbroke-grove", "harrow-road", "east-acton"];
const textOf = (a: (typeof publicAreas)[number]) =>
  [a.intro, a.routes, ...a.highlights, ...(a.advice ?? []).flatMap((x) => [x.title, x.text]), ...a.faqs.flatMap((f) => [f.q, f.a])].join(" ");

describe("area pages", () => {
  it("lists High Street Kensington first and Notting Hill second", () => {
    expect(publicAreas.slice(0, 2).map((a) => a.slug)).toEqual(["kensington", "notting-hill"]);
  });

  it("includes the six new areas once each, with their own advice and questions", () => {
    const slugs = publicAreas.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of NEW) {
      const a = publicAreas.find((x) => x.slug === slug);
      expect(a, slug).toBeDefined();
      expect(a!.advice!.length).toBeGreaterThanOrEqual(3);
      expect(a!.faqs.length).toBeGreaterThanOrEqual(4);
      expect(a!.metaDescription!.length).toBeLessThanOrEqual(160);
    }
  });

  it("does not repeat intros, advice or questions between pages", () => {
    const intros = publicAreas.map((a) => a.intro);
    expect(new Set(intros).size).toBe(intros.length);
    const advice = publicAreas.flatMap((a) => (a.advice ?? []).map((x) => x.text));
    expect(new Set(advice).size).toBe(advice.length);
    const newQuestions = publicAreas.filter((a) => NEW.includes(a.slug)).flatMap((a) => a.faqs.map((f) => f.q));
    expect(new Set(newQuestions).size).toBe(newQuestions.length);
  });

  it("makes no 'best', guarantee, office or fixed pickup claims", () => {
    for (const a of publicAreas) {
      const t = textOf(a);
      expect(t, a.slug).not.toMatch(/\bbest\b|guarantee|pass rate|door-to-door|we pick you up/i);
      if (NEW.includes(a.slug)) expect(t, a.slug).toMatch(/agreed|agree a/i);
    }
  });

  it("builds an area-specific WhatsApp enquiry", () => {
    const a = publicAreas.find((x) => x.slug === "east-acton")!;
    const msg = areaEnquiryMessage(a);
    expect(msg).toContain("driving lessons in East Acton (W3)");
    expect(msg).toContain("My postcode");
  });

  it("keeps Queensway north-flowing with signs and pedestrians, not a southbound turn", () => {
    const a = publicAreas.find((x) => x.slug === "queensway")!;
    const t = textOf(a);
    expect(t).toContain("north-flowing traffic");
    expect(t).toContain("Kensington Gardens");
    expect(t).toContain("direction signs");
    expect(t).not.toMatch(/Emerging there|Joining the Bayswater Road|southbound|southern end|turn (left|right)/i);
  });

  it("describes actual lane signs around South Kensington, not a blanket one-way system", () => {
    const t = textOf(publicAreas.find((x) => x.slug === "south-kensington")!);
    expect(t).toContain("actual lane signs and road markings");
    expect(t).toContain("museums");
    expect(t).not.toMatch(/one-way system|one-way streets/i);
  });

  it("makes hill starts conditional and removes exact-place incline and test-centre directions", () => {
    for (const slug of ["notting-hill", "ladbroke-grove"]) {
      expect(textOf(publicAreas.find((x) => x.slug === slug)!)).toContain("suitable slope");
    }
    for (const a of publicAreas) {
      expect(textOf(a)).not.toMatch(/southern end of Ladbroke Grove climbs|residential hill|direction of Greenford test centre|usually teaches towards/);
    }
  });

  it("has no semicolons in the revised public area prose", () => {
    for (const a of publicAreas) {
      expect([a.summary, a.metaDescription, textOf(a)].join(" "), a.slug).not.toContain(";");
    }
  });
});
