import { createFileRoute } from "@tanstack/react-router";
import { BUSINESS, BUSINESS_ADDRESS, BUSINESS_TIMEZONE, LESSON_HOURS_TEXT, PRICE_SUMMARY, GEORGE_AVAILABILITY } from "@/lib/business";
import { publicAreas } from "@/data/areas";

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        const u = BUSINESS.url;
        const body = `# ${BUSINESS.name}

> ${BUSINESS.legalName} (GSM) — manual and automatic driving lessons in West London since ${BUSINESS.foundingYear} (over 20 years). Based in Notting Hill, W11.

Phone / WhatsApp: ${BUSINESS.phone} (+${BUSINESS.phoneIntl})
Email: ${BUSINESS.email}
Address: ${BUSINESS_ADDRESS}
Regular business and lesson hours (${BUSINESS_TIMEZONE}): ${LESSON_HOURS_TEXT}.
WhatsApp: messages can be sent at any time. Replies are sent during the regular hours above.
Profiles: ${BUSINESS.sameAs.join(", ")}

Automatic lessons with George. Manual lessons with the GSM team. Beginners, nervous drivers, refresher lessons and test preparation. Meeting points are agreed by arrangement when booking. GSM has no local offices or fixed pickup points in the areas listed below. ${PRICE_SUMMARY} Lessons are paid before they take place, lesson length is agreed when booking, and 48 hours' notice is needed to cancel or reschedule. ${GEORGE_AVAILABILITY} George's teaching is patient and structured, including support after an unsuccessful test. Reviews: see the Google listing. We do not quote a review total.

## Pages

- [Home](${u}/)
- [About](${u}/about)
- [Driving lessons](${u}/services)
- [Prices](${u}/pricing)
- [How George teaches](${u}/how-i-teach)
- [Instructors](${u}/instructors)
- [Reviews](${u}/reviews)
- [Driving videos](${u}/youtube)
- [Areas we cover](${u}/areas)
- [Contact](${u}/contact)

## Areas we cover

${publicAreas.map((a) => `- [${a.area} (${a.postcode})](${u}/areas/${a.slug}): ${a.summary ?? a.intro}`).join("\n")}
`;
        return new Response(body, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
