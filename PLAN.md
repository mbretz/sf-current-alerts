# Current Alerts: LWC OSS + SLDS v1 prototype rebuild

Rebuild of the "Current Alerts" Salesforce module prototype from Figma. It is built with Lightning Web Components (open source) and SLDS v1, hosted on GitHub, and runnable on StackBlitz.

Figma source: file `2mjx8YUZis9Qmr75skeenk` (Current-Alerts), node `3:7278` (`variant=Badge`, 754 × 456).

---

## 1. What the design contains

One card, 754px wide in Figma (capped at **700px** in the build), white, 1px `#c9c9c9` border, 4px radius, `0 2px 2px rgba(0,0,0,.1)` shadow. It has three regions.

### 1.1 Card header
- Layout: 16px padding, 12px gap.
- 24px **Action icon `announcement`** (orange-red circle).
- Title "Current Alerts", bold 16/24, `#181818`.
- This matches the SLDS **Card Header** pattern. The header's right-hand actions slot is empty in this design.

### 1.2 Tabs with badges (custom component)
- Four tabs: **Account (2)**, **Branch (6)**, **Contact (2)**, **Department (2)**.
- A 1px `#747474` baseline runs under the whole tab bar.
- Each tab is 40px tall with `12px` horizontal padding, `8px` gap between label and badge, and 13/20 text.
- **Default tab:**
  - Regular-weight label.
  - Inset 1px bottom shadow `#747474`.
- **Selected tab (Branch):**
  - Bold label.
  - Inset 2px bottom shadow `#1589ee`.
- **Badge:** pill with `8px / 2px` padding, 12/18 bold text, `#181818` text, 23px radius.
  - Gray (default) on Account and Contact.
  - Orange (warning) on Branch and Department.
  - **Confirmed rule:** a tab's badge is orange when any alert in that category is critical, otherwise gray. Derived from data, never hard-coded.
- The selected tab's badge count (6) equals the number of rows shown below it (3 critical + 3 non-critical). The other tabs would show 2 rows each.

### 1.3 Alerts list (custom "Listbox - Row" and "Listbox - Row Expandable")
Row anatomy: `[chevron 16] [severity icon 16] [label 13/20]`, with 12px gaps and `12px / 8px` padding.

| Variant | Chevron | Icon | Label | Extra |
|---|---|---|---|---|
| Critical | chevron if expandable | `utility:alert` (orange `#dd7a01`) | **Bold** | |
| Non-critical | chevron if expandable | `utility:info_alt` (gray `#747474`) | Regular | |
| Not expandable | none (space reserved so icon and label stay aligned) | same | same | |
| Expandable, collapsed | `chevronright` | same | same | "Expand to read more" hint, 10/16 text, indented 28px |
| Expandable, expanded | `chevrondown` | same | same | Hint, then an 8px gap, then a description of up to 250 chars that wraps, 10/16 text, indented 28px |

Rows in the design:
1. Critical, not expandable.
2. Critical, expandable, collapsed.
3. Critical, expandable, expanded.
4. Non-critical, expandable, collapsed.
5. Non-critical, not expandable.
6. Non-critical, expandable, expanded.

---

## 2. Things to confirm or watch for

1. **DECIDED: default to stock SLDS v1 tokens** (no `theme.css` pixel-match overrides). The notes below are kept as a record of where the Figma differs from v1; those differences are accepted. The Figma values below are not the target.
   **Original observation: tokens are not stock SLDS v1.** The design uses `#181818` text, `#747474` icons and borders, `#dd7a01` badges, SF Pro at 13/20, and a 10px footnote. Stock SLDS v1 uses `#080707` or `#3e3e3c` text, `#fe9339` or `#ffb75d` warning, and Salesforce Sans at 14px. This looks like SLDS 2 or Cosmos-era values layered on v1 structure.
   - **Plan:** use SLDS v1 for structure, utilities and icons. Add a small `theme.css` of CSS custom properties and scoped overrides for the colours and type sizes above.
   - **Question:** do you want pixel match to the Figma (my default) or stock v1 look?
2. **Font.** SF Pro isn't webfont-licensable here. Use `-apple-system, "SF Pro Text", "Salesforce Sans", Arial, sans-serif`. It will render as SF Pro on Apple devices and degrade elsewhere.
3. **Badge colour semantics.** Is orange tied to "has critical alerts"? If so, derive it from data instead of hard-coding it.
4. **Non-expandable rows reserve chevron space.** I'm assuming this is deliberate, since the icon and label align with the expandable rows.
5. **Collapsed rows hug content (338px) while expanded rows are 632px in Figma.** I'm treating that as a Figma artifact and making rows full width of the card list.
6. **Row interaction.** The row model is a combination of the OOTB Listbox Row and Expandable Section, so I'll use `aria-expanded` on a button for the chevron and label, with the description in a region it controls.
7. **Hover and focus states** are not in the Figma. I'll use SLDS defaults (`slds-listbox__option` hover `#f3f3f3` style, focus ring) unless you provide more.

---

## 3. Tech stack

- **LWC Open Source** (`lwc`, `@lwc/synthetic-shadow`). Synthetic shadow lets global SLDS CSS and utility classes style component internals, the same way it works in a Salesforce org.
- **SLDS v1** via `@salesforce-ux/design-system`:
  - the compiled CSS, imported once globally;
  - the utility icon and action icon sprites, copied to `public/assets/icons`.
- **Bundler:** Vite with `@lwc/rollup-plugin`, or Rollup directly. I'll verify the choice that works in StackBlitz WebContainers in Phase 0.
- **No base Lightning components.** The library is `lightning-*` components, which are not in LWC OSS, and the design needs custom composition anyway. Everything is hand-written SLDS markup in `c-*` components.
- **GitHub Pages** deploy via GitHub Actions. Vite `base` is set from the repo name.
- **StackBlitz** opens straight from the repo (`stackblitz.com/github/<user>/<repo>`). A button for it goes in the README.

---

## 4. Project structure

```
sf-current-alerts/
├─ PLAN.md
├─ README.md                 # run locally, StackBlitz badge, Pages link
├─ package.json
├─ vite.config.js
├─ .github/workflows/pages.yml
├─ public/assets/icons/      # SLDS utility + action sprites (copied at install/build)
├─ index.html
└─ src/
   ├─ main.js                # synthetic-shadow import, SLDS CSS import, createElement(c-app)
   ├─ styles/theme.css       # token overrides (colors, font stack, footnote size)
   ├─ data/alerts.js         # mock data
   └─ modules/c/
      ├─ app/                    # page shell, holds state
      ├─ alertsCard/             # card, header + tabs + list (the "module")
      ├─ cardHeader/             # icon, title, optional actions slot
      ├─ icon/                   # sprite wrapper: category, name, size, color
      ├─ badge/                  # label, variant (default | warning)
      ├─ tabsBadged/             # NEW: tab-set with badge-in-tab support
      ├─ tabBadged/              # NEW: single tab (label, badge, selected)
      ├─ listboxRow/             # simple row
      ├─ listboxRowExpandable/   # NEW: row + expandable section
      └─ alertList/              # renders rows from data
```

### Component APIs (draft)

- **`c-icon`**: `category`, `name`, `size` (`x-small` | `small` | `medium`), `variant` (`default` | `warning`). Renders `<svg class="slds-icon ..."><use href="…#name"/></svg>`.
- **`c-badge`**: `label`, `variant` (`default` | `warning`). Maps to `slds-badge` plus theme override classes.
- **`c-tabs-badged`**:
  - `selected-tab` property.
  - Fires `tabselect` with `{ id }`.
  - Renders `role="tablist"`.
  - Supports arrow-key navigation, roving `tabindex` and `aria-selected`.
- **`c-tab-badged`**: `id`, `label`, `badge-count`, `badge-variant`, `selected`. Uses the `slds-tabs_default__item` and `slds-tabs_default__link` classes with a nested `c-badge`.
- **`c-listbox-row`**: `severity` (`critical` | `info`), `label`, and an `expandable` flag with `expanded`, `hint` and `description`. This is a single component or a thin pair (simple row, expandable row) sharing the same markup. I'll keep them as one component if the code stays clean, since the Figma treats them as variants.
- **`c-alert-list`**: `alerts[]`. Handles expand and collapse. Single-expand or multi-expand is a question below.

### Data model (mock)
```js
{
  id, category: 'account'|'branch'|'contact'|'department',
  severity: 'critical'|'info',
  title, description,        // description ≤ 250 chars
  expandable: boolean        // derived from description presence
}
```
Tab badge counts are computed from the data. Seed data reproduces the Figma exactly (Branch has 6 alerts and the other tabs 2 each).

---

## 5. Phases

**Phase 0: scaffold and spike (StackBlitz check)**
- `npm init`, add LWC, synthetic shadow, SLDS and the build tooling.
- Render "hello" with an SLDS class and one SLDS icon.
- Push to GitHub and open via the StackBlitz URL to confirm it boots. If it fails, switch tooling before building anything else.

**Phase 1: foundations**
- `theme.css` tokens, font stack and `c-icon` using the sprites.
- `c-badge`, with a visual check against the Figma badge (gray and orange).

**Phase 2: card shell and tabs**
- `c-card-header`.
- `c-tabs-badged` and `c-tab-badged`: selected and default styling, the 2px blue underline, keyboard support.

**Phase 3: rows**
- Simple row.
- Expandable row with chevron toggle and `aria-expanded`.
- Critical and non-critical styling.
- Alert list from mock data, filtered by selected tab.

**Phase 4: fidelity pass**
- Compare against `get_screenshot` of node `3:7278` at 1×.
- Check spacing, type, colours and icon sizes.
- Default demo state equals the Figma (Branch tab, rows 3 and 6 expanded).

**Phase 5: ship**
- README, GitHub Actions Pages workflow, StackBlitz badge and `.stackblitzrc` if needed.
- Basic a11y pass (tab order, `aria-*`, contrast).

---

## 6. Assets

- Icons should come from the installed SLDS sprites, not the Figma exports, since the design uses the stock SLDS icons (`action:announcement`, `utility:alert`, `utility:info_alt`, `utility:chevronright`, `utility:chevrondown`). I'll compare each against the Figma render.
- If an icon doesn't match, download the exact SVG from the Figma asset URL into `src/assets/`. Those URLs are temporary, so nothing will reference them at runtime.

---

## 7. Open questions

1. **Pixel-match the Figma tokens (recommended) or use stock SLDS v1 colours and type?**
2. **Interaction scope:**
   - Tabs filter the list (assumed).
   - Rows expand and collapse (assumed).
   - Single-expand or multi-expand? I'll default to multi-expand, because the Figma shows two rows open at once.
3. **Are the Figma frames the only screen?** Are there other states, such as an empty tab, loading, or a dismiss/acknowledge action? The header's actions slot is empty.
4. **GitHub details:** repo name and owner, and whether Pages should be enabled.
5. **DECIDED: width.** Card is fluid with `max-width: 700px`.
6. **Anything from the old prototype worth keeping** (class names, file names, mock data)?

I'll start Phase 0 once you've answered these. If you'd rather I proceed on the stated defaults, say so.

---

## 8. Decisions log

- **Tabs approach: option 2.** Copy the `tabset`, `tab` and `tabBar` source from `lightning-base-components` into `src/modules/c/`. Strip the private `lightning/*Private` imports and the `@salesforce/label` imports, replacing labels with plain strings. Add the badge beside `{tab.label}` in the tab bar template. Keep the keyboard navigation and ARIA logic. No runtime dependency on the package. Keep the upstream licence header.
- **Listbox row with expandable section:** custom build on the SLDS Listbox Row blueprint classes. The base package has no equivalent.
- **Width:** card has `max-width: 700px`.
- **Badge colour:** warning when any alert in the tab is critical, otherwise default. Derived from data.
- **Tokens:** stock SLDS v1.

### Styling approach
- Use SLDS component (blueprint) classes plus SLDS utility classes for everything possible. No hex values, no overrides of SLDS colours or fonts.
- Custom CSS is allowed only where SLDS has no class, kept in a single file (about 10 to 15 lines):
  - `max-width: 700px` on the card (the only remaining custom rule).
  - The description indent no longer needs CSS: `slds-m-left_small slds-p-left_medium` (0.75rem + 1rem = 1.75rem).
- Accepted differences from the Figma because of stock v1:
  - footnote text is 12px (`slds-text-body_small`) rather than 10px;
  - SLDS font stack rather than SF Pro.
- **Expand behaviour:** multi-expand (any number of rows open at once).
- **States:** only the states in the Figma. No empty, loading or dismiss states.
- **Hosting:** no repo exists yet. Create it with `gh`, push, then enable GitHub Pages.

### Phase 0 findings (done locally)
- Stack installed: `lwc` 9.7.2, `@lwc/synthetic-shadow`, `@lwc/rollup-plugin`, `@salesforce-ux/design-system` 2.264.3 (SLDS v1), Vite 8.
- `slds-theme_warning` renders as the same orange as the Figma badge, so no override is needed.
- Vite and LWC clash in three places, handled in `vite.config.js`:
  1. Vite's `vite:build-html` plugin claims component `.html` templates, so a small pre-plugin tags them with `?lwc-template`.
  2. LWC's empty placeholder stylesheets end in `.css`, so they are served as a virtual empty module.
  3. Vite's CSS minifier can't parse the SLDS stylesheet, so `build.cssMinify` is off.
- Consequence: **no per-component `.css` files**. Use SLDS classes, plus the one global stylesheet for the 700px cap and 28px indent. Revisit if that stops being enough.
- Icon sprites are copied into `public/assets/icons/` (`utility-sprite.svg`, `action-sprite.svg`) and referenced through `import.meta.env.BASE_URL`, so they work under the Pages base path.
- Verified with a headless Chrome screenshot. Not yet verified: StackBlitz, GitHub Pages.

### Phase 1 status (UI built, uncommitted until reviewed)
- Components built: `c-alerts-card`, `c-card-header`, `c-tabs-badged` / `c-tab-badged` / `c-tab-bar-badged`, `c-alert-list`, `c-listbox-row`, plus `c-icon` and `c-badge`.
- Tab components are my own trimmed implementation of the `lightning-tabset` pattern (not a copy of its source). `licenses/` and `NOTICE.md` carry the Salesforce terms for that software.
- Verified in headless Chrome against the dev server: layout vs. Figma, tab switching, lazy panel render, multi-expand, roving tabindex, arrow/Home/End keys, no console errors.
- **"More" overflow:** tabs that don't fit collapse into a "More ▾" tab with a dropdown (SLDS `slds-tabs_default__overflow-button` + click-dropdown classes). Badges travel with their tab into the menu. The selected tab always stays in the bar (choosing an overflowed tab swaps it in). Recomputes on resize via `ResizeObserver`. Keyboard: arrows reach "More", ArrowDown opens the menu, arrows/Home/End move in it, Escape closes and returns focus, outside click closes.
- Known differences from the base tabset: no vertical/scoped variants, icons or RTL; no `aria-controls` (cross-shadow-root id references trigger an LWC warning, so each panel has an `aria-label` instead).
- The LWC plugin now only processes `src/modules/**`, so `src/styles/app.css` stays plain global CSS.
- Not yet verified: production build under the Pages base path, StackBlitz, Pages deploy.
- **Critical icon colour:** Figma's `Icon/Warning` (`#DD7A01`) has no SLDS equivalent (no icon-specific or semantic icon hook exists in SLDS 2.264.3). Use the palette step `--slds-g-color-warning-base-60` through `c-icon`'s `warning-60` variant. No hex, no custom alias.
- **"More" button alignment and icon alignment:** fixed with stock utilities (`slds-button_reset slds-align-top` on the More button, `slds-grid` on row icon hosts).
