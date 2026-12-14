# Blog images: cover and diagrams

Every image goes to the user for approval before upload. Show options as files
(SendUserFile, `display: render`), at most two cover options and the diagrams
as a set.

## Style rules (from the user's feedback)

- **Minimal text in images.** Text belongs in the article. Diagrams carry short
  labels only; never paragraphs, never a headline baked into the picture.
- **Realistic and logical.** Mockups must look like a plausible screen or flow;
  a comparison must show exactly the difference the text describes, nothing more.
- **Opero-only logo** in app mockups (top-left of a mocked app). The small
  "opero | kodasoft" mark sits bottom-right on diagram frames.
- **Step diagrams are minimal tiles:** number, icon, two or three words. No
  descriptions under the tiles. Keep the last tile's label short enough to fit
  (e.g. "Review monthly", not "Adjust after a month").
- Icons must sit inside their shapes (a check mark overflowing its circle was
  rejected).
- 2–3 diagrams per article; place each under the heading it explains.

## Cover (Runware, Seedream 5.5)

Runware MCP (server `06852363-…`, tool `run`; load with ToolSearch). If the
server needs auth, tell the user to authorise it via /mcp. If the account is out
of credit, ask the user to top up; don't switch models without asking.

**The cover must show what the article is about, not a generic office.** The
user rejected a run of covers that were all "two people at a desk looking at a
monitor". Before prompting:

1. Name the article's core idea in one sentence (low code = building an app
   from ready blocks instead of writing code).
2. Pick a concrete, photographable scene that shows that idea, or the moment it
   pays off, e.g. paper cards on a table rebuilt as an app on a tablet (low
   code); a damage report filled on a tablet next to a crushed box in a
   warehouse (complaints); a stack of paper invoices next to a phone approving
   one (invoice workflow).
3. Vary the shot from recent covers (see the list below): change at least two
   of setting, shot type (overhead / close-up of hands / wide / single person
   in the field), number of people and props. Avoid the desk-and-monitor
   two-shot unless the article is literally about that.
4. Generate **two different concepts** (one image each), not two takes of the
   same prompt, so the user chooses between ideas.

Covers used so far (newest first; add each chosen cover here):

| Article | Chosen cover |
|---|---|
| jak wystawić fakturę w KSeF | wide shot, single person on site: the owner of an upholstery workshop sits on a stool at her worktable and sends an invoice from a laptop, wrapped cushion with a paper tag, finished armchair, shelves of fabric rolls, bright daylight (Seedream 5.5; option D, from the second pair after the owner asked for another take; not used: A, car mechanic at a workbench with a laptop and a car on a lift, B, close-up of a paper invoice pad going into a drawer next to a laptop, C, overhead of a hand ticking a handwritten checklist beside a laptop) |
| faktura ustrukturyzowana | still life, no people: an open box of unused window envelopes and a sheet of stamps pushed aside on a light desk, laptop in front with blurred structured code, a printed page, mug and pen (Seedream 5.5; option A; option B, wide shot of a carpentry workshop owner issuing an invoice on a tablet at her workbench next to a bubble-wrapped chair, not used) |
| certyfikaty KSeF | close-up, no face, on site: a driver at the open rear doors of a delivery van holds a printed invoice with two QR codes on a clipboard and scans one with a phone, boxes and a pallet behind (Seedream 5.5; option A; option B, an accountant back from holiday in her coat with a suitcase looking at a laptop next to a tray of invoices, came out dim, not used) |
| program do elektronicznego obiegu dokumentów (jak wybrać i ile kosztuje) | overhead, hands only: three printed software offers side by side on a light oak meeting table, one hand ticks a printed checklist with a pen, the other rests on an offer, calculator, highlighter, laptop corner (Seedream 5.5; option A; option B, owner seen from behind holding up a paper invoice to a wall screen during a demo with a finance lead beside her, not used) |
| przekazanie obowiązków (protokół i checklista) | medium shot in a logistics company office: an older man and a younger woman at a wall board of paper cards, he points while she writes on a clipboard, warehouse racks behind glass (Seedream 5.5; option B; option A, close-up of a laptop with keys, access card and phone slid across a desk to a colleague with a checklist, not used) |
| okres przechowywania dokumentów | close-up, no face: a hand feeds a printed sheet into an office shredder standing on its bin, strips falling in the clear window, open archive box with folders beside it (Seedream 5.5; option C, after the owner rejected A, wide records room with a woman moving boxes to a trolley, and B, hand at a grey shredding console, and asked for a shredder; D, sheet above a compact desk shredder next to clipped old invoices, not used) |
| konferencje i targi biznesowe 2027 | wide shot from a mezzanine into a European B2B fair hall: exhibitor stands with plain signage, visitors with lanyards in the aisles, daylight from a glass roof (Seedream 5.5; take A2, the first take looked like an East Asian expo; option B2, a café table at a fair with a floor plan, lanyard and coffee, not used; option B had made-up English month names) |
| biała lista podatników VAT | close-up, no face: a pen tip rests on the bank account number of a paper invoice, the other hand holds a phone with a blurred transfer form, highlighter on the desk (Seedream 5.5; take A2, the first take showed three hands; option B2, a woman ticking a payment list at a tall desk in a logistics office with loading docks outside, not used) |
| serwer MCP (rewrite of api-czy-mcp-asystent-ai) | close-up, no face: a hand takes one key off its hook in an open wall key cabinet, blue and grey tags (access only to what your role allows; Seedream 5.5; option D after the user rejected A, laptop with red threads to invoices/contract/card box, and B, bakery owner asking a phone; C, universal plug adapter into a socket, not used) |
| wdrożenie EOD (rewrite of dlaczego wdrożenia się przeciągają) | close-up at table height: hand places a paper invoice on a hand-drawn process sketch on the meeting table, contract on the sketch, colleague drawing a flow on a whiteboard behind (Seedream 5.5; take A4 of the workshop concept; not used: overhead workshop table with three people (A3), office manager carrying a box of binders past a half-empty shelf (B)) |
| workflow: co to jest (rewrite of proces zamiast pola ze statusem) | overhead still life, hand in frame: purchase request with a stapled quote on a desk, taped parcel, hand holding a phone with an approve button, desk calendar, mug (Seedream 5.5; option A, hand sliding a folder into a pigeonhole while holding a tablet with a process diagram, not used) |
| jak odebrać fakturę z KSeF (rewrite) | still life, no people: empty wire in-tray next to a tablet with a blurred invoice list, glasses, sticky notes (Seedream 5.5; option A, hands putting paper invoices into an archive box, not used) |
| rejestr pełnomocnictw (rewrite) | medium shot: woman in a records room pulls a folder from a filing cabinet and checks it against a tablet, shelves of binders (Seedream 5.5; option A, close-up of signing next to a binder and company stamp, not used) |
| KSeF od 2027 | close-up at a small shop counter: hands tear a till receipt from a receipt printer, tablet with a blurred e-invoice, card terminal (Seedream 5.5; option B, electrician invoicing at a kitchen table on a December evening, not used) |
| low code | overhead: hands laying paper cards into a flow, same flow rebuilt as an app on a tablet, printed spreadsheet (option D, warehouse leader with tablet and crushed box, not used) |
| automatyzacja procesów | two people at a desk, warehouse behind glass, he points at the monitor |
| obieg dokumentów (EOD) | office manager hands over a contract, colleague shows the register on a laptop |
| obieg faktur | finance manager at a laptop, colleague leans in, paper invoices |
| e-Doręczenia | overhead: rubber-banded registered letters with postal slips, phone with a blurred inbox notification |
| 13 older posts, recovered 2026-11-26 (diagram/mockup covers replaced; files in vault `_assets/okladki-2026-11-26/`) | close-ups: red pen circling one amount + ringing phone (automatyzacja regułami); hands pulling a thin folder from an archive box (historia sprawy); invoice handoff between hands + stamp (proces zamiast statusu); highlighted printout taped to a warehouse wall + phone (Excel). Overheads/still lifes: quote buried under papers with a faded sticky note (lejek); desk calendar with circled date + lit phone (powiadomienia); signed document + company stamps + tablet (pełnomocnictwa, unused); macro of blue and orange cable in a patch panel (API czy MCP). Wide: person facing a wall of sticky notes (wdrożenia); office mid-expansion, desks in plastic (firma urosła); drone shot of a business park with three companies (osobne systemy); software studio with port cranes outside (witamy). Single person on site: ops manager redrawing a whiteboard flow (kto zmienia proces); technician signing a report at a restaurant fridge (szablony) |

- Model **`bytedance:seedream@5.5`** (Seedream 5.5, chosen by the user on
  2026-11-26), `width 2736`, `height 1536`, `numberResults 1` per concept,
  `outputFormat PNG`, `includeCost true` (about $0.035 per image). No `settings`
  needed; it has no grounding option.
- Seedream comes out darker and more cinematic than the other models. It suits a
  close-up; for a dim indoor scene (evening, kitchen) ask for brighter, even
  light or it turns gloomy.
- Comparison on the same two prompts (KSeF article, 2026-11-26): FLUX 3
  (`bfl:flux@3-image`, $0.10, `settings {"grounding": false}`) was clean but
  slightly staged; Nano Banana 2.1 (`google:nano-banana@2.1`, $0.05, sizes from a
  fixed list, e.g. 2752×1536) was the most realistic but put a readable English
  heading on a screen and a British street outside a window. Use either only if
  the user asks.
- Prompt pattern (English): *Editorial documentary photograph / overhead
  editorial photograph … <the concrete scene for this article> … <one or two
  props that carry the idea>. Screens show soft, out-of-focus content, no
  readable text. Natural light, shallow depth of field, muted desaturated colors
  with cool shadows and subtle film grain, calm mood. Authentic, unposed, no
  logos, no readable text anywhere.*
- Download the result URLs with curl into the scratchpad, then crop, mute and
  convert:

```bash
.claude/skills/seo-article/scripts/render.sh cover raw-a.png out/ <slug>-okladka-a
.claude/skills/seo-article/scripts/render.sh cover raw-b.png out/ <slug>-okladka-b
```

  (1600×900, saturation 0.72, WebP via get-low; ~70–140 KB.)
- **Convert and compress only with `tools/get-low`** (`-to webp`), never
  cwebp, ffmpeg, sharp, ImageMagick or Runware's own WebP output. get-low can't
  resize, so headless Chromium only crops and mutes to a PNG and get-low makes
  the WebP; `render.sh` already does both. If you process a file by hand,
  finish it with `tools/get-low -to webp`.
- If `render.sh` fails with `bash\r: No such file or directory`, the checkout
  has CRLF line endings (`core.autocrlf`): run `sed -i 's/\r$//'` on the script.
- Alt text describes the scene and starts with the article's topic, e.g.
  "Automatyzacja procesów biznesowych: pracownik magazynu pokazuje…".

## Diagrams (HTML → headless Chromium)

`assets/diagrams/` holds the pages used so far. Each is a 1200×675 page whose
frames are `<section class="frame" id="…">`, shown via `:target`. They share
the colour tokens, Inter/Sora fonts, an inline icon set (`data-i="…"` → SVG)
and the embedded logo. Copy the closest one into the scratchpad and edit:

| File | Frames | Reusable pieces |
|---|---|---|
| `apb.html` | a1 workflow vs rules, a2 four tool types, a3 five step tiles | two-panel comparison, type cards with "Opero" tag and greyed others, numbered step tiles |
| `eod.html` | e1 stages, e2 documents that start a workflow, e3 register mockup | stage chain, document cards, app register mockup with Opero sidebar |
| `faktury.html` | f1 stages, f2 approval thresholds, f3 KSeF → workflow → ERP, f4 invoice register | threshold ladder, three-box flow, table mockup |
| `lc.html` | l1 layer stack with no-code/low-code brackets, l2 config-vs-code bars, l3 four step tiles | stacked layers with side brackets, three cards with proportion bars and a legend |
| `real.html` | d1 offices vs offices + companies, d2 timeline, d3 steps, cal calendar, d4/d5 | before/after comparison, timeline, calendar, inbox mockup |

When copying CSS between pages, rename classes that clash (`.st`/`.stg` and
`.mid` clashes broke pages). Keep colours consistent with any legend. Data in mockups must be plausible and anonymous (no real
company names, generic suppliers like "Dostawca IT").

Render, resize to 1600×900 and convert in one go:

```bash
.claude/skills/seo-article/scripts/render.sh diagram page.html out/ a1:workflow-i-reguly a2:rodzaje-automatyzacji a3:jak-zaczac-5-krokow
```

Look at every output (Read the WebP) before sending it. Final files ~20–40 KB.

## English diagrams

Write a `pairs.json` with exact Polish → English strings per frame and run:

```bash
.claude/skills/seo-article/scripts/translate_frames.py page.html page-en.html pairs.json
```

It stops on a missing string and lists Polish words left. Use English file
names (`workflow-and-rules.webp`), English mockup data (PLN amounts written
"PLN 12,300.00", English initials) and check label lengths again: English can
be longer.

## Archive

After upload, copy the final WebP files into the vault:
`/kodasoft/kodasoft-vault/website/_assets/<topic>/` and `<topic>/en/`.
