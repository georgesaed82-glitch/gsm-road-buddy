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
- Public social showcases use `GsmTikTokShowcase` with a platform prop: Instagram on home, TikTok then Instagram on Videos; load official profiles only after explicit choice and keep linked branded fallbacks. Keep gallery media/data intact but unmounted publicly. Why: profile-only owner direction without empty embeds or pre-consent third-party requests. Instagram shows `InstagramReelRow` (site-hosted clips from `src/lib/instagram-reels.ts`) when that list has usable entries, else the profile preview; the TikTok branch is never changed by Instagram work.
- Public pages carry no YouTube promotion; Instagram/TikTok URLs resolve through src/lib/instagram.ts and src/lib/tiktok.ts from site settings. `/youtube` stays the Videos route path. Why: owner decision; changing the path would break the canonical URL.
- Phone/WhatsApp GA4 events (phone_click/whatsapp_click) are sent only by the delegated listener in src/lib/contactLinkTracking.ts; trackContactClick must not also send GA. Why: one event per tap, covers dynamic links, no PII.
- Keep team pricing facts and individual pricing selection in business.ts and reuse TeamLessonPricing for team enquiry sections; this keeps school-wide starting rates separate from individual instructor rates.
- Official-API follower counts (TikTok via the connector gateway, optional Instagram token) use the generic engine in `src/lib/social-followers.*` with one private `site_settings` row per source; the public function `getSocialFollowerCounts` returns only count and last-checked time per account, and no credentials means no provider request or row. Why: one shared cached request per source, nothing private reaches visitors.
- Instagram follower sync state lives in the private `site_settings` row `instagram_follower_sync` (not in the public-read key list); only `src/lib/instagram-followers.*` server code reads or writes it and the public function returns the number alone. Why: the feed address and provider reply must never reach visitors, and no new table or access was wanted.
- Website favicon and Apple-touch links belong to the server-rendered root head, not theme tokens; manifest icons use the same approved badge resizes. Why: crawlers and hydrated pages must see consistent artwork even when saved themes contain old favicon URLs.
- All website headers and menus use the shared BrandBannerArt composition: original purple 1672×941 art plus the exact approved badge circle at (488,483), diameter 186, transformed as one layer group. Website logo/publisher/default social-image slots use the same badge; preserve article-specific covers and car lettering. Why: current and future pages must never reintroduce the old mortarboard seal or misalign the badge when cropped.
