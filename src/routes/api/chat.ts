import { createFileRoute } from "@tanstack/react-router";
import { WEBSITE_ASSISTANT_PROMPT } from "@/lib/website-assistant";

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
              { role: "system", content: WEBSITE_ASSISTANT_PROMPT },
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
