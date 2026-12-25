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
});
