<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Homepage CI (`tests/section-order/check.ts`) asserts the current public web homepage anchor order (top → videos → local-areas → gsm-buddy → get-in-touch) and absence of removed promotions; update it whenever the public homepage structure intentionally changes. Why: stale expectations caused hundreds of failure emails.
- Site settings merge ignores blank saved values over confirmed defaults (`mergeNonEmpty` in useSiteSettings). Why: empty CMS social fields previously blanked confirmed links.
- The public video section (`GsmTikTokShowcase`, home + Videos) shows one featured click-to-load video card; featured/gallery lists come from gsm-videos.ts and every card shares the single active-player store in activeGsmVideo.ts. Why: no third-party request before the visitor chooses, no duplicate card, one player at a time.
- Public pages carry no YouTube promotion; Instagram/TikTok URLs resolve through src/lib/instagram.ts and src/lib/tiktok.ts from site settings. `/youtube` stays the Videos route path. Why: owner decision; changing the path would break the canonical URL.
- Phone/WhatsApp GA4 events (phone_click/whatsapp_click) are sent only by the delegated listener in src/lib/contactLinkTracking.ts; trackContactClick must not also send GA. Why: one event per tap, covers dynamic links, no PII.
- Keep team pricing facts and individual pricing selection in business.ts and reuse TeamLessonPricing for team enquiry sections; this keeps school-wide starting rates separate from individual instructor rates.
