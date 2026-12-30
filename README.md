# Love Line prototype

A mobile-first, clickable prototype of the Love Line couples app. It follows the product spec changes: one open main chat, an optional private 5-step journey, Private and Shared dashboard views, the new couple and solo tools, and safety/privacy screens. Data stays in the browser (`localStorage`). There is no real backend and no real AI. Chat replies are scripted and rule-based, in a needs-not-blame tone.

This repo does not change the live Replit app.

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`). The layout is built for about 390px phone width and also works on desktop, where a left sidebar holds the main chat, starters, and featured tools.

```bash
npm run build
npm run preview
```

## Screen map

| Screen | What you can do |
|---|---|
| First use | 18+ confirmation, AI transparency note, separate unticked sensitive-data consent, then a look picker |
| Home | Start talking, four chips, partner invite, optional journey card, Tools tray |
| Talk | One main chat, skippable 3-step onboarding, starters, portraits, a plus menu for a photo, starter, or saved item, Save / Use this / Bring it to my partner |
| Together | Shared space, Couple Meeting, agreements, Weekly Check-In, Eight Conversation Topics |
| Couple Meeting | Turn-taking chat, pause, skip turn, end-of-conversation recap |
| Tools tray | All kept and new tools |
| Journey | Private / Shared switch, Personal Love Line, Couple Love Line |
| Private journey | What I Want → The Mirror → The Pattern → The Practice → The Connection |
| Settings | Starting point, portrait, color theme, light/dark, icon set, language, consent, download, delete |
| Help sheet | Quick Exit, Safety Pause, country picker, helplines |

Guest solo chat works without sign-in. “Private first. Together by choice.” stays visible on Home, Talk, and the Journey switch.

## Look system

The old Her | Him switcher is gone. Looks are two independent choices:

1. **Color theme** with **Light** and **Dark** modes. Themes are named by color and material: Rose coral, Chantilly blush, Flamingo lemon, Periwinkle, Apricot pistachio, Aqua mint, Sand, Cobalt, Racing green.
2. **Icon set**: Charms (Silver or Gold), Watch, or Cufflinks. Any theme can combine with any icon set.

Default look: Sand, Light, Charms, Gold.

Rose coral Dark uses the existing Midnight Plum tray. Sand Dark uses the existing Roasted Espresso tray. The other themes generate a darkened tray from their light art.

The header logo follows the icon set: heart charm for Charms, heart cufflink / watch-style emblem for Watch and Cufflinks.

### Icon art reused, and what still needs new renders

The prototype reuses icon art extracted from the fleece standalone mockup.

- **Charms** use the charm-style icons. Canvas tinting shifts metal toward Silver or Gold and recolors saturated gem pixels to the current theme color. This is convincing enough for a prototype, but the metal and gems are not newly rendered jewelry.
- **Watch** uses the watch / horology icons (gear, dial, chrono, movement, pocket watch, dock marks).
- **Cufflinks** reuse the closest existing cufflink, locket, key, and emblem art. There is not a full dedicated cufflink set.

These combinations still need new rendered art before a production look lock:

- Charms × Silver, every charm icon and the heart-charm logo, with true silver metal and theme-colored stones
- Charms × Gold, every charm icon and the heart-charm logo, with true gold metal and theme-colored stones
- Watch × each color theme, if watch metal or dial accents should follow the theme
- Cufflinks × Silver and Cufflinks × Gold, a full cufflink icon set and heart-cufflink logo (the prototype currently borrows watch/cufflink source art)
- Dock icons for Watch and Cufflinks, if they should be distinct from the charm dock marks

## Spec items implemented

- Mars & Venus framing and the 18 companion personas are removed. Start talking and Talk open one main chat.
- Four home chips remain. We just argued, Need to feel heard, and Big life talk open the main chat with an editable first line. Talk together opens the shared couple space.
- Optional, skippable 3-step onboarding. Answers can be changed in Settings. The closeness answer is stored privately and never shown back as a label.
- Starters: 4–6 at a time, based on onboarding, with See more.
- Private 5-step journey, offered and never blocking. Examples are labeled Example and removable. Pattern needs approval. Missed practice days are neutral.
- Journey dashboard split into Private and Shared. Shared unlocks after mock pairing. Personal Love Line and Couple Love Line.
- New tools: Vision, Guiding Values, How We Decide, After-a-Fight Repair, Ownership & Responsibilities, Energy-Level Share, rhythm examples, Eight Conversation Topics, couple recaps that both partners confirm.
- Kept tools: Couple Meeting, Agreement Maker, Weekly Check-In, Love Letter, Daily Spark, Appreciation Jar, How is your heart today?, review-then-share, Use this, saved advice.
- Safety/privacy UI: Quick Exit, Safety Pause, help sheet with country picker, 18+ confirmation, separate consent with withdraw, Download my data, Delete account. Legal copy is placeholder.
- Save is hidden on safety/crisis replies.
- Sweden help list includes 112, Kvinnofridslinjen, 1177, and Mind Självmordslinjen (90101).

## Stubbed or not in this prototype

- Real accounts, real pairing, real AI, and server-side privacy controls
- Full translation of new copy into all 39 languages (the picker and RTL layout switch are present)
- Helpline mapping for every language/country gap in the spec
- Dictation uses a demo fill when speech recognition is unavailable
- Live avatar remains hidden
- Pricing, billing, EU hosting, DPAs, DPIA, and lawyer sign-off
- Production icon renders listed above
- Existing Journey extras such as a full weekly recap engine and badge system are only lightly represented

## Decisions pending the owner

These defaults are in the prototype until the owner decides otherwise:

- Mobile uses one quilted Tools tray on Home and in the chat pull-up dock. Desktop also has a left sidebar.
- Talk together opens the shared couple space. The other chips open the main chat with the topic pre-filled.
- Color themes and icon sets are visual only. No gendered content or copy.
- Missed practice days show neutrally, with no streak penalty.
- Settings holds starting point, look, language, privacy, and consent.
- Guests can chat without sensitive-data consent. Saving chats on this device asks for that consent first. Declining still allows talking.
- Shared dashboard for an unpaired user explains that pairing unlocks it.
- Coaching names such as Repair Line and Small Bids stay in-chat behaviors, not separate screens.
- Example values and rhythm cards are labeled only as examples. Source names from the spec are kept out of the UI.
