# Portfolio — editorial blueprint

30 December 2026 · Working content and information architecture (not a visual redesign)

## Purpose

This is a personal engineering website, not a job-search résumé, an agency landing page or a catalogue of every technology ever used. The visitor should understand three things: Jelle builds software with an emphasis on dependable systems; he thinks carefully about how it is built; his curiosity extends beyond software.

The audience is other engineers, technical peers, future collaborators and anyone interested in the person behind the work. The site should be memorable without demanding that a visitor learn a new way to navigate.

## Research and judgment

There is no objective worldwide ranking of software-engineer portfolios. The following is a deliberately selected set of jury-awarded creative developer portfolios (verified award scores, ranked within this sample), supplemented by relevant engineering portfolios whose strength is content rather than animation. Awwwards weighs design 40%, usability 30%, creativity 20%, content 10%; award scores are not evidence of accessibility, conversion or engineering expertise.

| Awarded reference | Verified recognition | What is strong / what to take | What not to copy |
| --- | --- | --- | --- |
| [Bruno Simon](https://www.awwwards.com/sites/brunos-portfolio) | Awwwards SOTD 8.11, 21 Jan 2026; [CSSDA WOTM](https://www.cssdesignawards.com/wotm/brunos-portfolio/48599/) 8.77, Dec 2025 | The experience is the demonstration of his actual craft. A single coherent concept ties the interactions together; his [own site](https://www.bruno-simon.com/) explains the build and offers the underlying engineering context. | A heavy 3D game is appropriate to a creative WebGL developer, not to this site's audience. The technique must serve the story. |
| [Antoine Wodniack](https://www.awwwards.com/sites/aw-portfolio) | Awwwards SOTD 7.56, 12 Dec 2024 | Restrained two-colour identity; award highlights include hero, about scroll, contact hover and gallery. Interaction is one visual language, not a sequence of unrelated widgets. | No imitation of red palette, images, distinctive graphics or elaborate gallery. |
| [Guillaume Colombel](https://www.awwwards.com/sites/g-colombel-portfolio-2026) | Awwwards SOTD 7.50, 28 Oct 2026 | Project pages, a focused about section and transitions form a coherent journey; the award highlights fluid motion rather than decorative feature cards. | No mandatory preloader, cursor gimmick or carousel blocking access to text. |
| [Artem Shcherban](https://www.awwwards.com/sites/artem-shcherban-portfolio) | Awwwards SOTD 7.35, 5 Apr 2026 | A consistent monochrome identity extends through menu, contact and even 404; selected work and articles have their own hierarchy. | No extra portfolio filters or invented articles for a small collection. |
| [Dennis Snellenberg](https://www.awwwards.com/sites/dennis-snellenberg) | Awwwards SOTD 7.35, 4 Apr 2022 | Distinctive but disciplined navigation, transitions, contact and attention to microinteractions. | No scroll hijacking, oversized menu or freelance sales language. |
| [Federico Pian](https://www.awwwards.com/sites/federico-pian-portfolio-2024) | Awwwards SOTD 7.31, 28 Sep 2024 | A consistent gallery/scroll/transition model carries through even the error page. | No unrelated theme switch or excessive project transitions. |

Content-first comparison:

- [Brittany Chiang](https://brittanychiang.com/): identity and field of expertise are immediately clear; concise experience and project evidence follows. Borrow the clarity and direct links, not a résumé-based layout.
- [Paco Coursey](https://paco.me/): a short identity statement, real project links, a small writing archive and a personal 'now' section. Shows that restraint and genuine interests can communicate more than many skill badges.
- [Josh Comeau](https://www.joshwcomeau.com/about-josh/): unmistakably human language and small playful interactions that demonstrate the actual craft. The [portfolio guide](https://storage.googleapis.com/joshwcomeau/building-an-effective-dev-portfolio.pdf) emphasizes showing enthusiasm through concrete work rather than self-praise.
- [Julia Evans](https://jvns.ca/): organizes genuine learning and explanations by topic. The content is the proof; do not fabricate a writing archive, but give reading and curiosity a meaningful place.

**Visual anchor:** [Source](https://source.network/) remains the approved direction: black canvas, substantial typography, sparse accent, calm transitions, an explanation of principles with intentional illustrations. This is a corporate site, not a personal portfolio; the language and conceptual visuals here must be original. [Laravel Rust](https://laravel.com/rust) is a supporting reference for technical storytelling and restraint. Keep the existing wordmark, lime #c6ff33, square-grid identity and handmade pixel-bolt button. No new visual vocabulary just because a reference won an award.

## Content map

A single page, with existing direct navigation. Every section earns its place by answering a distinct question.

1. Header — identify the owner, navigate directly.
2. Hero — what does this person do?
3. Approach — why does it matter to him?
4. Principles — how does he think through engineering decisions?
5. Selected work — what can a visitor actually examine?
6. Learning — what informs the way he thinks?
7. Contact and footer — how can a visitor continue the conversation?

No separate skills wall, generic service offers, invented customer logos, metrics, seniority claims, client work or standalone blast-radius widget. Small real public projects are enough. Keep public portfolio copy in English; do not disclose private repositories, employer systems, credentials or private details. Nothing should suggest that a security, scale or availability target has been achieved unless there is public evidence.

## Text-only layout and proposed copy

Existing approved copy is the baseline. This is a proposed editorial hierarchy for the section issues, not a request to replace all the copy mechanically.

### 01 / Header

Left: original Jelle Stekelenburg wordmark (home). Right: Approach · Work · Learning · GitHub · Contact. Mobile: same links, simple accessible disclosure. No extra menus or secondary CTAs.

### 02 / Hero

**Build for the**  
**moments that**  
**matter.**

I'm Jelle, an AI-native software engineer focused on mission-critical software, secure architecture and systems designed to last.

Primary action: **Explore my approach** → Approach. The site needs no "hire me" banner. Use the existing square-particle motif only as a quiet supporting element. Keep handmade primary animation intact; button silhouette should be square on both ends.

### 03 / Approach

**Good software**  
**is quiet.**

The best systems are often the ones nobody has to think about. I care about what happens beneath the interface: how data moves, how systems fail, and what it takes to keep them dependable.

This short passage bridges the personal introduction and engineering principles. Keep it as a moment of calm; do not repeat the technical list or use another CTA. Let the whole thought be readable without motion.

### 04 / Principles

**My engineering**  
**principles.**

Five sequential entries, grounded in Jelle's own engineering philosophy rather than a framework-specific checklist:

**01 — Secure**

Secure by design.

Security goes far beyond a login form. I build it into every layer that handles data: identity, authorization, explicit policies, safe data handling and password hashing.

Identity / permissions / data protection

**02 — Scalable**

Scale without tangling.

Writing software is easier than ever. Designing architecture that can grow with it is the real challenge. I keep dependencies explicit and components loosely coupled, so capacity and capabilities can evolve independently.

Loose coupling / load distribution / clear boundaries

**03 — Timeless**

Built to outlast change.

Good software solves today's problem without trapping tomorrow's developer. I think ahead about likely changes, keep contracts stable and leave room to evolve without overengineering the present.

Stable interfaces / adaptability / restraint

**04 — Functionality**

Function over cleverness.

I use AI to write tests around the intended behavior before implementing it. Correctness comes first, performance second. Clever solutions and shortcuts only earn their place when they serve either.

Tests first / correctness / performance

**05 — Readable**

Readable by humans and AI.

Clear names, structure and consistent conventions should make code understandable without a running commentary. They give teammates and AI agents the same useful context, making changes easier to trust.

Naming / conventions / shared context

Each illustration is an original axonometric study with recognizable objects, dimensional surfaces, restrained lime accents and a purposeful cause-and-effect motion. Secure: two requests stop at a policy boundary; the permitted barrier opens and only the authorized token reaches protected data. Scalable: rising request volume adds a server alongside the two existing racks; its own load-balancer route activates only once it connects. Timeless: a familiar file upload works with a local disk, then cloud storage on the same connection. The upload interface and successful outcome stay the same; the connection pauses while storage changes. Functionality: a fixed test specifies three saved files; a partial result of two fails, then the third file is saved and the same test passes. Correctness is demonstrated before optimization, without fabricated performance metrics. Readable: clear code structure aligns across the human and AI reader’s layers. Crossfade between studies while preserving native scroll, reduced-motion and offscreen behavior. No manual motion controls. Foreground content shares a centered max-w-7xl editorial measure; sections, backgrounds and ambient artwork are full bleed. The models are conceptual illustrations, not claims about employer systems or achieved performance.

### 05 / Selected work

**Ideas into**  
**systems.**

Much of engineering happens outside a public portfolio. Personal projects give me a place to explore how systems work at a deeper level, from architecture to the details that make a product useful.

**Nuvio**  
Personal project / File management

A personal cloud file manager built with Laravel, Vue, Inertia and S3. I wanted to explore the architecture behind something as familiar as uploading a file.

Uploads are planned up front: smaller files are grouped into bounded batches, while larger ones use signed S3 multipart requests. Structural changes to each user's folder tree are serialized in a database transaction.

Action: **Source code** → [public repository](https://github.com/jellestekelenburg/Nuvio).

Use one real public screenshot with clear alt text. The work issue should inspect the public repository and substantiate a small problem/decision/proof narrative only from actual code. No mock customer impact, private project reveals or pretend case-study figures. If that evidence isn't strong, keep the current concise description. A compact toolkit line is optional; the purpose is practical context, not a grid of skill levels. Laravel · PHP · TypeScript · Vue · Inertia · MySQL · AWS · Git.

### 06 / Learning

**Stay curious.**

I enjoy learning beyond my own field. Books on business, biographies and decision-making remind me that engineering is ultimately about people, judgment and the things we choose to build.

**Different perspectives, the same curiosity.**

Reading is how I challenge my own assumptions. I would rather change my mind when the evidence changes than defend an idea just because it is mine. Learning isn't about collecting information. It's about recalling, questioning and applying it when it matters.

A selection from my bookshelf (title / author / theme):

1. *Steve Jobs* — Walter Isaacson — Craft & conviction
2. *The Scout Mindset* — Julia Galef — Seek truth over certainty
3. *Clear Thinking* — Shane Parrish — Getting closer to the source
4. *Atomic Habits* — James Clear — Systems over goals
5. *Make It Stick* — Peter C. Brown, Henry L. Roediger III & Mark A. McDaniel — Learning that lasts
6. *How to Avoid a Climate Disaster* — Bill Gates — Thinking in systems
7. *The Psychology of Money* — Morgan Housel — Long-term judgment

Do not claim ratings, reading dates or completion. Retain the currently strong text-first list and reflective passage. The learning issue evaluates reading rhythm, wrapping, hierarchy and the more specific Clear Thinking theme, not a new layout for novelty.

### 07 / Contact and footer

**Let's think**  
**together.**

Interested in building reliable software, thoughtful AI workflows or simply exchanging ideas? I'd love to hear from you.

Primary action: **Say hello** → existing email link. Footer: original identity, copyright, GitHub, LinkedIn, back to top. No tracking, form, or urgency banner.

## Shared editorial rules

- Every emphatic heading ends with exactly one visible period: either a normal period or the pixel mark in its place where that signature is intentionally used, never both. The accessible heading still has normal text punctuation. Use a single shared rule on all headings and check wrapping; don't tack a mark after a normal full stop.
- Preserve the original pixel button 25-frame-cell geometry and stepped text reveal; square silhouette on both sides, focus and touch states checked. Original lime and wordmark remain constant.
- Keep one continuous visual rhythm. Generous negative space is intentional only if it helps the reader. Each motion effect should communicate state, hierarchy or continuity; no horizontal overflow, no mandatory scroll interaction, no decorative-only content that interrupts the narrative.
- No fake copy or random demos. No new sections unless necessary and justified by this blueprint.
- Semantic headings, anchor navigation, usable keyboard and touch, clearly labelled motion control, system reduced-motion honored. Text visible at 320 CSS px, short and tall viewports. Test actual Chromium and WebKit emulation (not a substitute for a physical device).
- Reuse the current Laravel / Vue / Inertia and Motion-v implementation. Keep the existing dependency and security maintenance; no new heavy animation dependency without a measured need.

## Implementation process

One GitHub issue per section, plus one shared foundation issue and one integration/quality gate. For each issue: inspect current implementation; research 1–3 relevant references; write concise rationale and layout/interaction decisions in the issue; implement only that scoped change in a labelled commit on the existing review branch; run relevant tests; inspect actual screenshot or interaction; only mark complete when verified. A section may remain unchanged if it already meets the criteria. Avoid unrelated redesigns and don't merge or deploy before maintainer review. Cross-section regressions and agreed changes are tracked in the final quality issue.

Sequence: shared system → header → hero → approach → principles → selected work → learning → contact/footer → integrated QA. Keep this document as the working source of truth; update it if a researched section warrants a different content decision.
