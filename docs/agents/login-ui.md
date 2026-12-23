# Login UI

## Split shell (`global/shell.css`, `global/split.css`)

The form sits left and a generated composition right (≥ 62rem). Below that, the artwork becomes a
slim band above the form.

- **The form comes first in the DOM.** Grid rows move the artwork above it on narrow screens without
  changing source order, so the keyboard reaches the fields first. `static-posture.test.ts` pins the
  order.
- **The artwork panel is a fixed dark field in both themes** (`--color-surface-*`, which don't flip).
  It is the contrast partner to the form half.
- The panel paints its own flat navy ground, so the frame before the island generates anything is a
  brand surface, not a hole.
- **The form half carries `.tds-wash`** (tds-shared ≥ 0.23.0). Put it on `.auth-panel`, not
  `.auth-page`; on the page it would run under the artwork half, which owns its ground.
- **`.tds-brandbar--sm` sits under the wordmark**, spaced by `.auth-brand__bar` (margin only). It is
  the page's only ornament.

## Password eye (`.auth-password__reveal` in `LoginForm.tsx`)

A **toggle** (2026-10-09, asked for; it replaced hold-to-reveal): one press shows the password, the
next hides it. `aria-pressed` carries the state under one stable name, "Passwort anzeigen".

- **Every submit masks it again**, so a shown password never carries on into the next attempt.
- **`preventDefault()` on `pointerdown`** keeps focus (and the caret) in the password field; the
  click still fires. Enter and Space reach it as a native button click.
- **`type="button"`**, or checking the password would submit the form.
- **Not `.btn`**: the primitive's 44 px min-height would burst the 40 px field. Geometry is local;
  the `pointer: coarse` block grows it to 44 × 44 alongside `.field-boxed`.

## Form controls

- **Errors announce and shake.** Every form routes its error through `useFormError()`
  (`src/components/formError.tsx`). An error about fields (wrong credentials, wrong current
  password, too short, mismatch, invalid address) sets `aria-invalid` on those fields: a red ring in
  every layout, kept while focused. On the split layout (≥ 62rem, `SPLIT_QUERY`) the message is a tip
  beside the first of those fields; narrower it is the pill above the form. Errors without a field
  (429, 403, network) are always the pill. Exactly one element carries the message, always
  `role="alert"` and carries `errorId`; each named field spreads `invalid(field)`, which sets
  `aria-invalid` and `aria-describedby` to that id, so the reason is read again on focus. Pass
  `errorId` to both `<ErrorPill>` and `<Field>`. Editing a named field clears the error. tds-shared's `errorBounceScript` (inline in
  `Layout.astro`) shakes the message, the fields and the submit button as they turn on; the error is
  cleared on every submit, so the same message failing twice shakes again.
- **The tip is a sibling of the label** (`.auth-field > label` + `.auth-field__tip`), never inside it:
  label content becomes the input's accessible name. It is positioned with `transform`, because the
  bounce animates `translate`. `.auth-panel` takes `z-index: 1` on the split layout, or the artwork
  (later in the DOM, `.tds-wash` isolates the panel) paints over the tip.
- **Focused fields show no ring and no recoloured border**; the pressed-in well changes colour
  (tds-shared ≥ 0.49.6).
- **Inputs use `.field-boxed`**, not `.field` (the underline variant looked half-rendered next to a
  focus outline).
- **The remember-me checkbox is `.auth-remember`** with an explicit `id` / `htmlFor` inside a `<div>`.
  `.auth-form > label` (child combinator) styles field labels; a wrapping label made the option read
  as a third input. Keep the child combinator.
- **A navy button never casts a navy shadow.** `--tds-shadow-ink` is the brand navy, so under
  `.btn-primary` the offset fused into one slab; the filled button re-points it to
  `--color-accent-pink` (both themes). The ghost button keeps the navy ink.
- **Buttons carry `.btn` and a `.btn-*` variant.** `.btn` is geometry, `.btn-primary` colour only.
  `global.css` may position a button (`.auth-form .btn { margin-top }`) but never re-declare its
  geometry.

## Page motion is native (tds-shared ≥ 0.38.6)

`LoginForm` is `client:load` on the page whose LCP it is. Shape changes (the session-check spinner
handing over to the form, an error pushing fields down) run through tds-shared's
`transitionUpdate` (`reshape()`): spinner and form share the view-transition name `auth-login`, so
the browser grows one into the other. Pages cross-fade via `page-transitions.css`. LCP is set by the
cookie notice.

## Holiday seasons (tds-shared `./seasons`, 2026-12-22)

Asked for: the landing page's seasonal themes on the login page too. Christmas 1–26 Dec, New Year 27 Dec–6 Jan,
Easter Good Friday–Easter Monday, Halloween 24–31 Oct, by the visitor's own date (`seasonBootScript()` inline in
`<head>`). Preview: `?season=weihnachten|jahreswechsel|ostern|halloween`, `?season=aus`.

- **All of it sits in the artwork panel** (`.auth-season`, decorative, `aria-hidden`, no pointer): particles, a visitor
  in the sky and the greeting at the panel's foot in coral (6.6:1 on the navy). Never over the form.
- **The wordmark wishes** (`seasonWishMarkup("de")`, tds-shared ≥ 0.68.17, asked for 2026-12-22): right of it in
  `.auth-brand__name`, „Tracht Solutions wünscht Ihnen frohe Weihnachten“; it wraps rather than push the theme toggle.
- The wordmark wears the hat. **No magic word** (`mountSeasonEggs`) on a page with a password field, and no footer edge
  (the legal row is light and small).
- Every loop is inside the shared reduced-motion opt-in and nothing reads the pointer, as the artwork rule asks.
- **A press in the season** (`mountSeasonPress`, reads no keys, so it runs here, tds-shared ≥ 0.68.16, asked for: themed animations on a press):
  a click on a button fills it briefly with the season's particles, behind its label and clipped to its shape, so
  text stays in front. Hat and footer edge lie behind their host's letters.
- `src/lib/seasons.test.ts` pins it.
