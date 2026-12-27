# Workflow recovery

# Visible teaching and instructor pricing

- [x] Update homepage and teaching page with the six teaching questions and calm, supervised progression.
- [x] Add team-level lessons from £45/hour while preserving George's four prices and named profiles; retain tracked enquiry links.
- [x] Check phone/desktop pages and pricing rules: 11 tests passed, homepage regression passed at 320/390/820/1440, all five profiles visible; leave preview unpublished.

- [x] Fix Ubuntu 26.04 / WebKit ICU incompatibility and isolate browser caches; run #302 passed all browsers.
- [x] Inspect recent failed workflows and group repeats by root cause: runs #294–#301 share the WebKit ICU launch failure; other active checks are green.
- [x] Apply minimal fixes for each distinct remaining cause without weakening tests or changing website behaviour; no additional recent cause found.
- [x] Rerun affected checks and report verified results, unresolved items, and any input needed; runs #302 and #303 passed Chromium, Firefox and WebKit, including a warm-cache WebKit run.
- [x] Do not publish.

# Homepage TikTok showcase

- [x] Match the uploaded desktop reference around the live TikTok embed using existing GSM artwork.
- [x] Hide side decorations and centre the embed on phones; change no other section.
- [x] Verify phone and desktop preview, Analytics/consent preservation, and leave unpublished.

# Shared homepage and Videos TikTok showcase

- [x] Reuse the agreed GSM branded showcase on both pages with the same live embed and responsive behaviour.
- [x] Centre the requested explanatory sentence at the bottom of both TikTok sections.
- [x] Verify both pages on phone and desktop, run relevant checks, and leave unpublished.

# Desktop TikTok embed refinement

- [x] Enlarge the shared laptop/desktop TikTok embed about 40% and reduce/bring in both side branding columns.
- [x] Move the explanatory sentence below the heading on laptop/desktop only; retain the existing mobile order and sizing.
- [x] Check homepage and Videos page at phone, laptop and desktop widths; run regression checks and leave unpublished.

# Videos-only TikTok gallery

- [x] Resolve ten supplied short links to ten distinct GSM video IDs and verify official oEmbed support.
- [x] Add genuine TikTok covers, responsive thumbnails, one official muted player at a time, and per-video TikTok fallbacks to the Videos page only.
- [x] Test all ten official players in Chromium: link 7 played muted once; links 1–6 and 8–10 returned TikTok's server error, and link 7 also failed on a later attempt.
- [x] Verify single-player behaviour and phone/desktop layouts in Chromium and Firefox; WebKit repeatedly closed, so its checks remain unverified.
- [x] Confirm the homepage and YouTube destinations remain unchanged; run checks and leave unpublished.
- [x] All ten videos played during the subsequent fresh retries; TikTok's server errors were intermittent. WebKit remains externally blocked by browser crashes.

# Videos profile loading

- [x] Inspect TikTok requests and eliminate the Videos-page creator embed script-loading waterfall without changing the homepage or consent.
- [x] Genuine profile appeared in 0.9–1.5 seconds in Chromium/Firefox at 390/1280px with no overflow; homepage embed unchanged, TikTok consent visible, three focused tests and automatic build passed. WebKit crashed, so Safari timing remains unverified; unpublished.

# Public profile showcases

- [x] Replace homepage video with Instagram profile and stack TikTok/Instagram profiles on Videos, preserving remaining content.
- [x] Verify profile links, click-to-load fallback behaviour, mobile layout and homepage order; leave unpublished.

# Instagram Reel row

- [x] Build the swipeable one-at-a-time Reel row for the Instagram section (home and Videos), TikTok untouched; verified with temporary clips, then removed them.
- [x] Populate the row with George's three authorised MP4 previews and actual posters, in the requested order; no sound control or third-party consent step.
- [x] Verified all three real MP4s and genuine posters on Home and Videos at 320/390/430/1280px; phone finger swipes and desktop arrows reach the final clip, only one video loads/loops, manual and off-screen pause/resume work; reduced-motion tap playback passed. All 74 tests and homepage section-order checks passed. TikTok code unchanged; unpublished.

# Public local search follow-up

- [x] Correct local-road advice and conditional hill-start practice without data changes.
- [x] Add compact full Areas links, preserve W8 then W11 and update global schema description.
- [x] Align existing assistant published rates, areas, hours and enquiry-only guardrails.
- [x] Run focused tests and local phone/page checks, save without publishing.

# Shared wide banner badge

- [x] Replace the baked-in seal with the approved badge in one shared composition for headers and menus.
- [x] Audit article publisher/default logos and crawler/icon paths without changing settings or article covers.
- [x] Check desktop/phone rendering, tests and build; commit without publishing.

# Showcase correction (26 Dec 2026)

- [x] Followers and Likes only; paid-subscriber figure, fallback and admin editor removed.
- [x] Hide the roundabout posts, pinned stat and four disliked hosted clips; single "Normal stop or emergency?" card; Instagram profile card.
- [x] Checked Home and Videos at 320/390/1280 on both tabs with play counting blocked; tests and build pass; committed, unpublished.

# Compact phone video section and live logo audit (26 Dec 2026)

- [x] Compact shared showcase on Home and Videos; portrait preview and TikTok player fit below the sticky header at 320/375/390/430 and desktop.
- [x] Audited all 30 live sitemap pages for icons, share images and schema logo; fixed the relative homepage share image and the offline page's old icon.
- [x] Tests, build and layout checks pass with play counting blocked; committed, unpublished.

# Simplified selected video showcase

- [x] Home: one verified red lane-corridor clip, compact inline player.
- [x] Videos: two-column square tiles and accessible one-at-a-time viewer, no unfilled slots.
- [x] 150 tests and build pass; checked both routes at 320/390/1280 with all POSTs/social requests blocked, playback/fullscreen/close/Escape/focus/reduced motion; saved without publishing.
- [x] Superseded by the six-originals grid; "Spot the mistake" (20 Dec) is now shown, "Approaching on red" not identified.

# Social cards and six originals (26 Dec 2026)

- [x] Home: two stacked social cards (Instagram, then TikTok) with Followers and verified Profile views; no videos.
- [x] Videos: six verified full TikTok originals in a 3×2 square grid, one official player in a focused viewer.
- [x] Owner-entered profile-view snapshots with reporting period in admin social settings (form not browser-tested).
- [x] Icon audit: site clean on www and bare host; Google's cache still holds an old icon; Search Console not connected.
- [x] 157 tests, build, 320/390/1280 checks pass; committed, unpublished.
- [x] Owner selected strict top six by official views; replace the varied selection and verify the gallery.
- [ ] Owner to enter verified profile views and reporting periods in admin.

# Home follow cards, carousel and 2×3 Videos (26 Dec 2026, late)

- [x] "/" opens Home at the top on a fresh visit.
- [x] Home: large Instagram and TikTok follow cards with Followers/Likes, then three-video swipe carousel.
- [x] Reviews tab green with gold star; Videos tab gold.
- [x] Videos: strict top six, 2×3 grid of 9:16 inline players.
- [x] Tests, build, 320/390/desktop checks; commit without publishing.

# Revision: hero first, compact socials + total counter, handpicked six (26 Dec 2026, 22:52)

- [x] One green-and-white nav style for all five tabs.
- [x] Home: hero on top; compact social cards + "Total followers" counter near the bottom; three previews in a 3-column grid.
- [x] Videos: six handpicked newest lessons in fixed order, 2×3.
- [x] Tests, build, 320/390/desktop checks; commit without publishing.
- [x] Superseded video selection; the final Traffic Lights slot is now Videos-only and explicitly awaits its exact post link.

# Final screenshot-confirmed video selection (26 Dec 2026, 23:04)
- [x] Match five exact official covers/IDs and refresh their views; sixth Traffic Lights release remains link-needed.
- [x] Videos fixed six; Home only top three among these six; preserve all other layout/settings.
- [x] 167 tests and build pass; 320/390/1280 layout, selection, sum, player URL/fallback and Stop checks pass; homepage regression passes 320/390/820/1440.
- [x] Tried all five actual official embeds: TikTok returned errors/app prompts, so playback remains unconfirmed; exact post fallbacks preserved. Save without publishing.
- [x] Superseded: owner confirmed Turning Right Minor Road to Major Road as the sixth film.

# Final owner correction (26 Dec 2026, 23:41)
- [x] Identify the exact sixth original and replace Traffic Lights; preserve fixed six and Home ranking only within them.
- [x] Instagram 10.1K followers / 30K Reels interactions, owner snapshot; prominent classic icon, dated editable followers and automatic total recalculation.
- [x] 170 tests and build pass; 320/390/1280 layout, selection, counter arithmetic, root/top, no-overflow and sixth-player fallback/Stop checks pass. Reduced-motion and normal counter checks pass.
- [x] Tried all six actual official embeds: TikTok returned errors/app prompts, so playback remains unconfirmed; exact links retained. No real iPhone check or signed-in admin save test. Save without publishing.

# Consolidated finish (26 Dec 2026, 23:46)
- [x] Home order: car hero → Get in touch → teaching strip, areas and pricing links → GSM Buddy → social cards, counter and three videos.
- [x] Same social cards and Total followers counter on Videos, under the six-video grid.
- [x] Counter counts up once from 1,000 through 5,000 / 10,000 / 15,000 / 20,000 to the real total in about 2.6 s; reduced motion shows the total at once.
- [x] 173 tests, typecheck, homepage order check (320/390/820/1440) and Home + Videos checks at 320/390/1280 pass. TikTok playback itself still unconfirmed here; not published.

# Narrow layout swap (26 Dec 2026, 23:53)
- [x] Move entire Follow GSM directly after the hero intro button; keep remaining sections in order.
- [x] Remove shared counter milestone badges and shorten caption, preserving animation/data.
- [x] Home/Videos 320/390/1280 checks pass: order/adjacency, cards/links, exact six and top three, grids, no overflow/duplicates, 2.6-second count-up, reduced motion and re-entry. 173 regression tests and build pass. Save without publishing.

# Final Home order (26 Dec 2026, 23:59)
- [x] Intro → socials/counter/clips → existing non-contact content → final contact section and moved green button.
- [x] Home/Videos 320/390/1280 checks pass: intro/social adjacency, contact last, single moved CTA and working contact URLs, grids/IDs, no overflow, count-up and reduced motion. 173 tests and permanent order checks pass; build clean. Save to main without publishing.

# Shared social card polish (27 Dec 2026)
- [x] Wider/taller platform cards, prominent icons, tactile rims/arrows and dimensional stats; one link per card.
- [x] Home/Videos 320/390/1280 layout, single links, focus, reduced motion, contrast (Instagram ≥6.1:1, TikTok 18.9:1), no overflow, unchanged grids/order/counter pass. 173 regression tests, homepage order checks and build pass. Save without publishing.
