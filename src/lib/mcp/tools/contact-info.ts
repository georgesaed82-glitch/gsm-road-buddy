import { defineTool } from "@lovable.dev/mcp-js";
import { LESSON_HOURS_TEXT, WHATSAPP_REPLY_NOTE } from "@/lib/business";
import { publicAreas } from "@/data/areas";

export default defineTool({
  name: "contact_info",
  title: "GSM contact details",
  description:
    "Return GSM Driving School's public contact information (phone, WhatsApp, website) so an assistant can pass it to a learner.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const info = {
      businessName: "GSM Driving School",
      phoneDisplay: "+44 7961 585231",
      phoneTel: "tel:+447961585231",
      whatsapp: "https://wa.me/447961585231",
      website: "https://www.gsmdrivingschool.com",
      coverage: `West London — ${publicAreas.map((a) => `${a.area} (${a.postcode})`).join(", ")}. Meeting points agreed by arrangement.`,
      hours: `${LESSON_HOURS_TEXT} (UK time)`,
      whatsappReplies: WHATSAPP_REPLY_NOTE,
    };
    return {
      content: [
        {
          type: "text",
          text: `${info.businessName}\nPhone: ${info.phoneDisplay}\nWhatsApp: ${info.whatsapp}\nWebsite: ${info.website}\nHours: ${info.hours}\n${info.whatsappReplies}\nCoverage: ${info.coverage}`,
        },
      ],
      structuredContent: info,
    };
  },
});