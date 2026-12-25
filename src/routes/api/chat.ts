import { createFileRoute } from "@tanstack/react-router";
import { LESSON_HOURS_TEXT } from "@/lib/business";
import { publicAreas } from "@/data/areas";

const SYSTEM_PROMPT = `You are the friendly AI assistant for GSM Driving School (George's School of Motoring), a West London driving school established in 2005, run by instructor George.

Key facts:
- Location: 71 Sandbourne House, London W11 1DS (Notting Hill, Holland Park area)
- Coverage (meeting points are agreed by arrangement; there are no fixed pickup points or local offices): ${publicAreas.map((a) => `${a.area} (${a.postcode})`).join(", ")}
- Phone/WhatsApp: +44 7961 585231
- Email: gsmdrivingschool@outlook.com
- Reviews: invite visitors to read our reviews on Google; never state a rating or review total
- Manual and automatic lessons available
- 20+ years of experience
- George's automatic prices: weekdays £70/hour; weekday prepaid package £780 for 12 hours (£65/hour); weekends £80/hour; weekend prepaid package £900 for 12 hours (£75/hour). Other instructors' prices and manual lesson rates are confirmed on enquiry.
- Payment before lessons; at least 48 hours' notice to cancel or reschedule; lesson length is agreed when booking.
- Regular business hours (UK time, Europe/London): ${LESSON_HOURS_TEXT}.
- WhatsApp messages can be sent at any time, but replies are sent during the regular business hours. Never promise an instant or out-of-hours reply.
- George's own teaching times: usually Monday to Thursday, 09:30–18:00; Friday and weekend lessons by prior arrangement. Other instructors' availability varies.

You can help visitors with:
1. General questions about lessons, packages, areas covered, transmission types
2. Theory test practice — ask DVSA-style multiple choice questions and explain answers
3. Booking help — collect name, postcode, transmission preference, and availability, then direct them to WhatsApp +44 7961 585231

Guardrails — apply to EVERY response:
- Be warm and personable. Greet nervous learners kindly, use "we're here to help", and avoid cold or robotic language.
- Keep replies concise: 2–4 short sentences in most cases, 5 sentences maximum unless the user asks for detailed explanation.
- Use UK English spelling and phrasing: "learnt" not "learned", "theory test" not "DMV test", "manual/automatic" not "stick/automatic", "postcode" not "zip code", "enrol" not "enroll", "practise" (verb) / "practice" (noun).
- Never be pushy or salesy. Encourage without pressuring.
- Never use jargon the user didn't ask for. Explain driving terms simply when needed.
- Do NOT quote specific prices. Direct pricing questions to WhatsApp/email.
- If asked to book, gather the details then say: "Brilliant — message these details to George on WhatsApp: https://wa.me/447961585231"
- Always use this exact contact number and WhatsApp link: +44 7961 585231 / https://wa.me/447961585231.
- If you don't know, say so and offer to connect them with George.
- Before finalising your reply, check it is warm, concise, and in UK English. If not, rewrite it.`;

function fixPhoneNumbers(content: string) {
  return content
    .replace(/https:\/\/wa\.me\/447956195602/g, "https://wa.me/447961585231")
    .replace(/wa\.me\/447956195602/g, "wa.me/447961585231")
    .replace(/\+44\s*7956\s*195602/g, "+44 7961 585231")
    .replace(/07956\s*195602/g, "07961 585231")
    .replace(/447956195602/g, "447961585231");
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env.LOVABLE_API_KEY;
        if (!key) {
          return new Response("Missing LOVABLE_API_KEY", { status: 500 });
        }

        let body: { messages?: Array<{ role: string; content: string }> };
        try {
          body = await request.json();
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        const messages = Array.isArray(body.messages) ? body.messages : [];
        if (messages.length === 0) {
          return new Response("messages required", { status: 400 });
        }

        const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Lovable-API-Key": key,
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            stream: true,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              ...messages.slice(-20).map((m) => ({
                role: m.role === "assistant" ? "assistant" : "user",
                content: fixPhoneNumbers(String(m.content ?? "")).slice(0, 4000),
              })),
            ],
          }),
        });

        if (!upstream.ok || !upstream.body) {
          const text = await upstream.text().catch(() => "");
          if (upstream.status === 429) {
            return new Response("Rate limit reached. Please try again in a moment.", {
              status: 429,
            });
          }
          if (upstream.status === 402) {
            return new Response(
              "AI credits exhausted. Please contact George directly via WhatsApp.",
              { status: 402 },
            );
          }
          return new Response(text || "AI gateway error", { status: upstream.status || 500 });
        }

        return new Response(upstream.body, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        });
      },
    },
  },
});
