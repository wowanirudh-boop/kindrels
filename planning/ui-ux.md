# UI and UX plan

Area: **ui-ux**. Draft for the integrator. Confidence labels: **high** = follows directly from a binding item or an MVP lesson; **medium** = a reasoned default, open to tuning; **low** = a guess that needs a playtest.

## 1. Scope

**In scope:**
- Every screen the player sees, and how the screens connect.
- Battle presentation: layout, plates, sprite staging, command input, targeting, Calls, log and animation timing.
- The input layer: keyboard, gamepad and touch.
- Responsive layout for desktop and for phones in portrait and landscape.
- Accessibility, text style, string tables for UI text, and the UI kit that every other track uses to build screens.

**Left to other areas:**
- **combat**: battle rules, turn resolution, stamina numbers, the content and costs of Calls, and the battle event stream. ui-ux renders the battle and collects commands; it never decides an outcome.
- **creatures-progression**: stats, XP, EP, evolution rules, Talent trees, mastery and Combos. ui-ux shows them and sends edit commands.
- **trainers-competition**: TrainerClass, the Call catalogue, rivals, and the logic and simulation of the bracket. ui-ux draws the bracket and the stage tracker.
- **world-regions**: the content of Areas, maps, habitats, travel rules and the overworld renderer. ui-ux owns the HUD drawn over the overworld, plus the map screen's presentation.
- **story**: dialogue content and cutscene scripts. ui-ux provides the text box and the choice widget.
- **creature-design**: Form art, size classes and poses. ui-ux sets the staging rules the art must fit.
- **architecture-tooling**: scene and router framework, the save storage backend, the build, CI and the Playwright harness. ui-ux supplies the screen specs and the tests that run on that harness.

## 2. Binding inputs

| Ref | Requirement | UI consequence |
| --- | --- | --- |
| R01, §20 v0.2 | Four difficulties, chosen before starting and changeable at any time outside active battle | New Game picker; Options entry is disabled in battle and gives the reason |
| §20 v0.2 | Fair AI: no access to the player's uncommitted commands | The UI shows nothing about the foe's pending choice; there is no "AI is thinking" tell |
| §16 v0.34 | Simultaneous hidden commitment; switching has a cost | An explicit Commit step in doubles; switching shown as a command with its cost |
| §16 v0.31 | Shared stamina replaces per-move use counts | Stamina bar per Kindrel; every Move and Combo shows its cost; no per-move counters anywhere |
| §16 v0.51/v0.53 | 19 types, Terra naming, Astra | 19 type styles; never colour alone |
| §17 R10, v0.35, v0.54 | Party of 8; singles and doubles; no triples | Team grid of 8; battle layouts for 1 and 2 active per Side only |
| §18 v0.36, v0.38, v0.51 | TrainerClass; Calls cost CP, separate from stamina | Separate Call button and CP pips on the trainer strip |
| §11 v0.20, v0.51 | Type expertise only, up to +30%, mean of the two types against dual-type foes; "Show progress and matchup bonus clearly" | Expertise tab with 19 bars; a matchup badge on battle plates |
| §12 v0.24, v0.25, v0.23 | Voluntary evolution with notice; permanent branches; EP carries over | Ready badge, requirements checklist, branch comparison, irreversible confirmation, EP surplus preview |
| §12 v0.27, §14 v0.30, v0.32 | Learned library kept; limited equipped slots; incompatible Moves kept but unusable; mastery; one variant chosen | Library vs equipped UI; disabled rows with reasons; variant selector |
| §15 v0.33 | Combos are player-named, trained, kept and equipped in limited slots | Combo list, naming dialog, Combo slots |
| §13 v0.28 | One Talent point per level; capacity limit on active Talents; respec outside battle | Tree view, active-capacity meter, respec flow |
| §5 v0.8, v0.10, v0.51, v0.53 | 64-entrant knockout with a third-place match; top 3 advance; four checkpoints; roster, Move and Talent locks during endurance stages | Bracket screen, stage tracker, lock states on all edit screens |
| §3 v0.49 + 2026-12-06 | Region of capture recorded per individual; halls accept local captures only; regional and lifetime team presets | Region mark on every Kindrel; eligibility state; preset tabs |
| §23 v0.46 | Permanent lifetime record per Kindrel | Record tab |
| §4 v0.50 | 800 Forms; 200 per Region catalogue | Catalog with per-Region counts; virtualised lists |
| §9 v0.11 | Levels up to 1000 | Every level field fits 4 digits |
| §22 v0.40 | Capture uses an orb-emitted beam, not a throw | The command label is "Capture"; no throw animation or wording |
| §26, CLAUDE.md | Original interface and no franchise terms; no individual-value or effort-value stats | Own vocabulary (Catalog, Storage, Crests); no hidden-stat displays |
| §4 v0.54 | All art is code-drawn vector, made by the assistant | UI art is vector or SVG too; Kindrel portraits rendered from the same art functions |

## 3. Design

### 3.1 Lessons from the MVP

| Problem in the MVP | Rule for this game |
| --- | --- |
| Big Kindrels filled the battle screen. `battleFit.ts` shrank by raw art size, then capped by room, so caps fought each other per layout. | Sprites fit a **stage box** reserved by the layout and scale by **size class**, not raw art units (§3.4). |
| Stat-stage badges were drawn *outside* the card, then moved under the trainer plate as a patch, and silently dropped on overflow (`if (x + w > r.w) break`). | All per-Kindrel information lives **inside** the plate, in a reserved badge row; overflow shows "+N". |
| A held run key was lost on map change because scene keys reset when a scene restarted (fixed late with `runKeys.ts`). | The input layer is global from day one; held state never belongs to a scene. |
| `view.ts` (dpr-crisp canvas, design unit `ui`, `compact`/`portrait`) | Keep the approach and formalise it into three layout classes. |
| Playwright screenshot script at 3 viewports | Keep it and extend it to a matrix with automated overlap checks. |

### 3.2 Screen map

```
Title ─┬─ Continue ─────────────────────────────┐
       ├─ New Game (name, look, difficulty, text) ─► Overworld (HUD)
       └─ Options / Credits                      │
Overworld ─► Battle (singles | doubles) ─► Evolution prompt / Learn prompt
          ─► Dialogue box / Choice / Shop / Facility (Combo workshop, Talent respec)
          ─► Pause menu: Team · Catalog · Bag · Map · Trainer · Options · Save
Team ─► Kindrel screen [Overview · Moves · Combos · Talents · Expertise · Record]
     ─► Storage · Presets
Championship hall ─► Bracket / Stage tracker ─► Battle
```

Screens are routed by id (`'team'`, `'kindrel'`, …). The Back action always pops exactly one screen. A screen never opens a screen of the same id twice on the stack.

### 3.3 Layout system

All UI is laid out in **design pixels (dp)**. One dp is a CSS pixel at the reference size, scaled by `k`.

- Reference frames: landscape 960×540; portrait 540×960.
- `k = clamp(min(cssW/refW, cssH/refH), 0.72, 1.8)`.
- The canvas is sized in device pixels, as in the MVP.

| Layout class | Condition | Examples (CSS px → k) |
| --- | --- | --- |
| `wide` | landscape and short side ≥ 520 | 1280×720 → 1.33; 1920×1080 → 1.8 (capped) |
| `phoneLandscape` | landscape and short side < 520 | 844×390 → 0.72 (390/540 = 0.722) |
| `portrait` | h > 1.05·w | 390×844 → 0.72; tablet 820×1180 → 1.23 |

Rules (high confidence):
- Safe-area insets (`env(safe-area-inset-*)`) are subtracted before layout.
- The minimum touch target is 44×44 CSS px, after `k` is applied. At k = 0.72 a button is therefore at least 61 dp.
- Every screen defines all three layouts. A layout test fails if any two interactive boxes overlap, or if any box leaves the safe area.
- Text never scales below 13 CSS px at the default text size.

### 3.4 Battle screen

**Zones** (landscape `wide`, in dp of the 960×540 frame):

| Zone | Singles | Doubles |
| --- | --- | --- |
| Command panel | bottom, h 150 (y 390–540) | same |
| Foe plates | top-left, 300×92 at (12,12) | two compact plates, 290×66, stacked at (12,12) and (12,84) |
| Player plates | right, 300×100 at (648,284) | two compact plates, 290×66, at (658,248) and (658,320) |
| Trainer strip (party pips, CP) | foe: under its plates; player: above the command panel, left | same |
| Foe stage boxes | 300×170, ground at (720,230) | 220×150, ground at (640,215) and (840,245) |
| Player stage boxes | 340×200, ground at (250,380) | 250×170, ground at (190,380) and (400,365) |

`phoneLandscape` uses the same frame, with the command panel shrunk to h 130 and the plates at 0.9×.

In `portrait` (540×960 frame):
- The field takes y 0–560 and the command panel y 560–960.
- The foe plate is at the top-left. The foe stage box is 260×190, with its ground at (380,300).
- The player stage box is 300×220, with its ground at (170,540). The player plate sits at the right, at y 450–550, clear of the box.
- In doubles, each box is scaled 0.75× and placed side by side.

The layout test (§6, UI-6) is the authority on these numbers. The values above are a starting point (medium confidence).

**Sprite sizing rule** (high confidence on the principle, medium on the factors). Each Form's art declares its bounds `w×h` in art units, its foot anchor, and a `sizeClass`. The scale is:

```
f = { XS: 0.40, S: 0.55, M: 0.70, L: 0.85, XL: 1.00 }[sizeClass]
scale = f × min(boxW / artW, boxH / artH)
minimum: on-screen height ≥ 28 dp (XS never vanishes)
```

The sprite's foot anchor sits on the box's ground point. It is never placed by its centre.

Worked examples, foe singles box 300×170:
- An XL dragon, 260×180 art: 1.0 × min(1.154, 0.944) = 0.944 → drawn 245×170 dp. It fills the box and stays clear of every plate.
- An L serpent, 400×100 art: 0.85 × min(0.75, 1.7) = 0.6375 → 255×64 dp.
- An XS mouse, 40×30 art: 0.40 × min(7.5, 5.67) = 2.27 → 91×68 dp.

The XL-to-XS on-screen ratio is about 2.5×, which compresses real-world size differences while keeping them visible.

The boxes are disjoint from the plates, the strips and the panel by construction. A test checks every Form at every layout and format (§6).

**Plates** have a fixed height, whatever they contain. Their rows:
1. Name and "Lv 1000". The level always has room for 4 digits.
2. Type chips and a status chip.
3. HP bar. Player plates show numbers ("184/240"); foe plates show the bar only (see Q2).
4. Stamina bar.
5. Badge row: stage badges ("Atk +2"), then the expertise badge ("+18% vs Fire/Air"). At most 4 badges are shown, then "+N". Tapping or focusing the plate opens a details sheet that lists everything.

Compact doubles plates merge rows 1 and 2, and keep the badge row.

**Command flow:**
- Root menu per active Kindrel: **Fight**, **Switch**, **Bag**, **Capture** (wild battles only), **Run** (wild battles only). Beside it is a separate **Call** button showing the CP pips (e.g. ●●●○).
- Fight grid:
  - Equipped Moves, then a divider and the equipped Combos. The slot counts are open, so the grid flows to fit 4–8 Moves and 0–3 Combos.
  - Each Move button shows: name, type chip, stamina cost, mastery pips (0–5), and the chosen variant's short tag.
  - When a target is known: an effectiveness hint, as text and a shape: "▲ Strong", "▼ Weak" or "✕ No effect" (Q1).
  - Combos also show "Interruptible", if they are.
- **Cost preview**: focusing a Move ghosts its cost on the stamina bar. If stamina is too low, the button is disabled with "Needs 40 stamina".
- **Targeting** (doubles): valid targets highlight, both on their plate and on their sprite. The arrow keys or the D-pad cycle through them; tapping a plate or sprite picks it. A spread Move highlights all its targets and asks for no choice.
- **Commit**: in singles, choosing an action commits it, unless Options › "Confirm before commit" is on. In doubles, a summary strip shows "A: Ember Slash → Foe 2 · B: Switch → Reedling · Call: Rally". Back edits any entry, and **Commit** locks the turn. There is no turn timer (fairness and accessibility; high confidence).
- **Log**: a single-line ticker above the panel, with "Log" to open the full turn history. Holding Confirm fast-forwards animations.

### 3.5 Other screens

| Screen | Content and rules |
| --- | --- |
| Title | Continue (slot summary: trainer, Region, play time, crests), New Game, Options, Credits. Title text is a placeholder until the owner picks one (§26 v0.53). |
| New Game | Four steps, each with Back: name (≤ 12 characters; on-screen keyboard on touch and gamepad); look (8 presets); difficulty (four cards, Normal preselected); text speed. Starter and TrainerClass choices are story beats shown in the dialogue widgets. |
| Overworld HUD | Area name toast (top-left, 2.5 s), collapsible objective line, Menu button (top-right) with a dot when a Kindrel can evolve or has an unspent Talent point, interaction prompt with device glyph, autosave spinner. Touch: floating stick (port the MVP's `stick.ts` logic) plus A and B, in a 196 dp bottom band in portrait or at the sides in landscape; Run is a toggle on touch. |
| Pause | Team, Catalog, Bag, Map, Trainer (class, rank, crests, Call loadout), Options, Save. |
| Team | 8 slots (4×2 grid on `wide`, list on `portrait`): portrait, name, level, HP, status, Region emblem of capture, EP-ready dot. Inside a hall, ineligible Kindrels are dimmed with "Caught outside this Region". Tabs for the Expedition and Championship presets (v0.49). Reorder by drag, or Confirm then arrows. Storage is a paged grid filtered by Region, type and level. Championship locks show a padlock and disable every edit control with the reason, never hide it. |
| Kindrel › Overview | Art, types, level, XP bar, current stats (no hidden stats exist), EP bar ("EP 84 / 120 → Next form"); when ready, a checklist (EP, catalyst, condition, each ✓/✗). |
| Kindrel › Evolution | Branch cards side by side: new types, stat deltas including decreases (v0.26), newly eligible Moves, Moves that become unusable, Talent additions, EP surplus ("120 − 100 = 20 EP carries over"). Confirm states "This is permanent" and needs a 1.2 s hold (tap fallback: a second dialog). "Not now" always available (v0.24). |
| Kindrel › Moves | Equipped slots beside the learned library (sort by type, cost, mastery). Incompatible Moves stay listed, greyed, with "Not usable by this form". Mastery bar; variant selector with one active variant. |
| Kindrel › Combos | Equipped Combo slots and learned Combos (components, cost, interruptible). Rename here; creation happens at the workshop facility with the same component in create mode. |
| Kindrel › Talents | Pannable, zoomable node graph; arrows and D-pad follow graph edges, not screen position. Header "Points 12 · Active 4/6". Nodes show state (locked, available, owned, active), cost and effect. Respec previews the refund. A list mode (grouped by path) is the phone fallback. |
| Kindrel › Expertise | 19 rows: chip, 0–30% bar, value; sort by type or value. Calculator: pick one or two types to see the mean ("Fire 24%, Air 10% → +17%"). |
| Kindrel › Record | Capture place, date, level; battles W/L; Regions; titles; evolutions; mastered Moves; Combos; notable wins (v0.46). |
| Catalog | Virtualised list of 800. Filters: Region ("Tidewater Delta 37/200"), type, status, Family. Unseen = number and blank frame; seen = art and name; caught = types, Family chain with conditions, habitats by Area, size class. |
| Bag | Pockets: Orbs, Recovery, Battle, Catalysts, Manuals (Move teaching), Key. "Use" opens the Kindrel picker with per-Kindrel compatibility. In battle only the pockets combat allows. |
| Map | Region map with Areas, player marker, discovered habitats, travel points. World view of 8 Regions; locked advanced Regions read "After the five expeditions". |
| Championship | Stage tracker (Bracket → High Council → Final, checkpoint ticks, v0.51). `wide`: 64-entrant bracket in 6 zoomable columns; `portrait`: "My path" plus round tabs listing pairs. Third-place match as its own card. Scouting card shows what trainers-competition makes public. Results animate round by round (instantly under reduced motion). |
| Options | Difficulty (disabled in battle, with reason); text speed (slow, normal, fast, instant); battle speed (1×, 2×, skip); motion (full, reduced, minimal), shake, flashes; text size (100/125/150%); high contrast; effectiveness hints (Q1); confirm before commit; music and SFX volume; key and pad remapping; touch layout (stick or D-pad, left-handed). |
| Save | 3 manual slots and 1 autosave (after each battle, Area change and championship checkpoint). Disabled in battle and inside an endurance stage, with the reason. Export and import a save file, against browser storage being cleared. |

### 3.6 Input

Logical actions: `up down left right confirm cancel menu info tabPrev tabNext run pageUp pageDown`.

| Action | Keyboard | Gamepad (standard mapping) | Touch |
| --- | --- | --- | --- |
| Move or navigate | Arrows or WASD | Left stick or D-pad | Stick, or tap the target |
| Confirm | Enter, Space, Z | A (bottom) | Tap |
| Cancel / Back | Esc, Backspace, X | B (right) | Back button (top-left) |
| Menu | Esc on the overworld, M | Start | Menu button |
| Info | I | Y | Long press (450 ms) |
| Previous/next tab | Q / E | LB / RB | Tap tab, or swipe |
| Run (hold) | Shift | B held on the overworld | Run toggle |

Rules:
- Held state is tracked at window level, survives scene changes, and resets on blur or visibility change (MVP lesson).
- The prompt glyphs follow the last device used.
- Every interactive element is focusable, and the focus ring is 3 dp gold with a 2 dp dark outline, visible on every background.
- Pointer and touch interaction never requires focus.
- No action needs simultaneous buttons or fast repeated presses. Holds have tap alternatives.
- Remapping covers keyboard and gamepad, and is stored in Settings.

### 3.7 Accessibility

- **Type colours.** A chip is always an icon, a colour and a 3-letter abbreviation. Colour is never the only cue, because 19 hues cannot all be separated under colour-vision deficiency. The chip's text and icon colour is chosen automatically for a contrast of at least 4.5:1.

  | Type | Colour | Abbr. | Type | Colour | Abbr. |
  | --- | --- | --- | --- | --- | --- |
  | normal | #9C9A8E | NOR | dark | #4A3F48 | DRK |
  | fire | #E8642C | FIR | ghost | #6B5BA8 | GHO |
  | water | #3A7FD5 | WAT | dragon | #5B4ACF | DRA |
  | grass | #4CA34A | GRA | terra | #C4904E | TER |
  | electric | #F2C230 | ELE | rock | #8F7A52 | ROC |
  | ice | #7FD3E8 | ICE | air | #9DBBEA | AIR |
  | poison | #9B4FB8 | POI | metal | #8C9AA6 | MET |
  | bug | #9AAE2A | BUG | light | #F6D6E8 | LIG |
  | fighting | #B8452F | FGT | astra | #17425F | AST |
  | psychic | #E85A8C | PSY | | | |

  The type icons are original glyphs: for example, a drop for water and a four-point star for astra. A test simulates protanopia, deuteranopia and tritanopia, and checks that chip pairs whose icons are similar in shape still differ in lightness (ΔL ≥ 15).
- **Effectiveness, status and stage changes** use text and a shape, never colour alone.
- **HP bars** show numbers on the player's side. The bar's colour change from green to amber to red comes with a notch pattern at the 50% and 20% marks.
- **Contrast**: body text ≥ 4.5:1 and large text ≥ 3:1 (WCAG 2.2 AA). High-contrast mode raises borders to 3 dp and removes translucency.
- **Text size**: the 100% type scale is 12/14/16/20/26/34 dp. 125% and 150% scale only the text tokens. Every screen must pass the layout test at 150% on 390×844, with no clipping and with ellipsis only where a details sheet exists.
- **Reduced motion**: defaults from `prefers-reduced-motion`.
  - *Reduced* replaces shakes, zooms and flashes with fades of 150 ms or less, and stops idle sprite bobbing.
  - *Minimal* shows results with no tweens.
  - Never more than 3 flashes per second, at any setting.
- **Time**: there are no timed inputs, and dialogue never auto-advances by default.
- **Screen readers**: the battle log and dialogue are mirrored to a visually hidden `aria-live` region, and menu focus changes announce the focused label. Full screen-reader play is not a goal (medium confidence; see the Risks).

### 3.8 Text style

- **Spelling**: British spelling in player text (colour, specialise), matching the owner's documents.
- **Capitalisation**: sentence case for buttons, titles and labels ("Ready to evolve"). Capitalise game terms: Kindrel, Move, Combo, Talent, Expertise, EP, Call, Region.
- **Battle log**:
  - Plain and short: "Reedling used Ember Slash." "Strong hit." "Weak hit." "No effect." "Foe Tusker is worn out."
  - Avoid the genre's stock battle phrases.
  - At most two lines per event.
- **Numbers**: "Lv 245", "+18%", "EP 84/120", "40 stamina". Digit grouping from 10,000 ("12,400").
- **Reasons**: disabled controls always say why, in the form "Needs X" or "Locked during Y".
- **Strings**: every string lives in a string table keyed by id, with named parameters (`'battle.used': '{user} used {move}.'`). No concatenation, and plurals go through a plural helper, so that localisation stays possible.
- **Names**: Kindrel nicknames and Combo names are limited to 12 and 18 characters, with a profanity filter left open.

### 3.9 UI kit

**Technology** (medium confidence; to agree with architecture-tooling):
- **Menus and full screens** are DOM (Preact + TSX), layered over the game canvas.
- **The overworld and the battle field** are drawn on the canvas, with Phaser if architecture-tooling keeps it.
- **Battle plates and the command panel** are DOM, positioned from the layout rectangles.

Rationale:
- Long lists (800 Catalog entries, 64-entrant brackets, Talent graphs, Move libraries), text scaling, scrolling, IME name entry and `aria-live` are far cheaper in DOM.
- The MVP spent much of its UI code (`kit.ts`, `widgets.ts`, `base.ts`, about 1,300 lines) on things the browser already does.

**Tokens**: `space` (a 4 dp scale), `radius`, `color` (ink, paper, accent, danger, focus, hp.good/mid/low, stamina, xp, ep, expertise), `type` (the scale above), `motion` (durations scaled by the motion setting), `z` (layers). The visual theme carries forward the MVP's warm "paper and ink" look (Q3).

**Components**:
- Layout: `Screen`, `Panel`, `Tabs`, `VirtualList`, `Grid`.
- Controls: `Button`, `IconButton`, `Toggle`, `Segmented`, `Slider`, `Stepper`, `TextInput` (with on-screen keyboard), `HoldButton`.
- Chips: `TypeChip`, `StatusChip`, `StageBadge`, `ExpertiseBadge`.
- Bars and pips: `Bar` (hp, stamina, xp, ep, expertise; with a ghost preview), `Pips` (CP, mastery, party).
- Overlays: `Dialog`, `ConfirmDialog`, `InfoSheet`, `Tooltip`, `Toast`.
- Dialogue: `TextBox` (typewriter text, speaker, choices).
- Pickers and display: `KindrelPicker`, `KindrelPortrait`, `KeyHint`, `LockNotice`.

Every component:
- takes a `disabledReason?: string`;
- is focusable through the focus manager;
- renders at all three text sizes;
- appears on a `?screen=kit` gallery page, which is screenshot-tested.

## 4. Contracts

```ts
// --- provided by ui-ux ---
export type LayoutClass = 'wide' | 'phoneLandscape' | 'portrait';
export interface Viewport { cssW: number; cssH: number; dpr: number; k: number; layout: LayoutClass;
  safe: { top: number; right: number; bottom: number; left: number }; }
export function getViewport(): Viewport;
export function onViewportChange(cb: (v: Viewport) => void): () => void;

export type Action = 'up'|'down'|'left'|'right'|'confirm'|'cancel'|'menu'|'info'|'tabPrev'|'tabNext'|'run'|'pageUp'|'pageDown';
export interface InputService { held(a: Action): boolean; onPress(a: Action, cb: () => void): () => void;
  stickVector(): { x: number; y: number }; lastDevice(): 'keyboard'|'gamepad'|'touch'; pushContext(id: string): () => void; }

export interface TypeStyle { color: string; textOn: string; abbr: string; icon: string /* svg path */ }
export const TYPE_STYLE: Record<TypeId, TypeStyle>;

export interface UiService {
  open(screen: ScreenId, params?: unknown): Promise<unknown>;   // resolves on close
  say(lines: DialogueLine[]): Promise<number | null>;          // choice index
  confirm(o: { title: string; body: string; hold?: boolean }): Promise<boolean>;
  toast(text: string, kind?: 'info'|'success'|'warn'): void;
  pickKindrel(o: { filter?: (uid: KindrelUid) => string | null /* reason or null=ok */ }): Promise<KindrelUid | null>;
}
export interface DialogueLine { speaker?: string; portrait?: string; text: string; choices?: string[] }

export interface Settings { difficulty: 'casual'|'normal'|'hard'|'master'; textSpeed: 0|1|2|3; battleSpeed: 1|2|'skip';
  motion: 'full'|'reduced'|'minimal'; shake: boolean; flashes: boolean; textScale: 1|1.25|1.5; highContrast: boolean;
  effectivenessHints: 'always'|'learned'|'off'; confirmCommit: boolean; music: number; sfx: number;
  bindings: Partial<Record<Action, string[]>>; touchLayout: 'stick'|'dpad'; leftHanded: boolean; }

// --- needed from combat ---
export interface BattleSnapshot { format: 'singles'|'doubles'; kind: 'wild'|'trainer'; turn: number;
  sides: Record<SideId, { trainer?: { name: string; cp: number; cpMax: number; partyPips: ('ok'|'status'|'fainted')[] };
    slots: (SlotView | null)[] }>; }
export interface SlotView { uid: KindrelUid; formId: FormId; name: string; level: number; types: TypeId[];
  hp: number; maxHp: number; stamina: number; maxStamina: number; status: StatusId | null;
  stages: Partial<Record<StatId, number>>; expertiseVsOpposite: number | null /* fraction */; }
export interface SlotOptions { moves: CommandOption[]; combos: CommandOption[]; switches: CommandOption[];
  items: CommandOption[]; calls: CommandOption[]; canCapture: boolean; canRun: boolean; }
export interface CommandOption { id: string; label: string; type?: TypeId; cost?: number; masteryPips?: number;
  variantTag?: string; interruptible?: boolean; disabledReason?: string; targets: TargetRule; }
export type TargetRule = { kind: 'none'|'self'|'allFoes'|'all' } | { kind: 'one'; valid: SlotRef[] };
export type PlayerCommand = { slot: number; optionId: string; target?: SlotRef };
export interface TurnInput { commands: PlayerCommand[]; call?: { optionId: string; target?: SlotRef } }
export function getOptions(slot: number): SlotOptions;
export function effectivenessHint(attack: TypeId, target: SlotRef): 0 | 0.25 | 0.5 | 1 | 2 | 4 | null; // null = hidden by setting
export function submitTurn(t: TurnInput): void;
export type BattleEvent = /* owned by combat */ { kind: string; [k: string]: unknown };
export function describeEvent(e: BattleEvent): { textId: string; params: Record<string, string | number> } | null;

// --- needed from creatures-progression ---
// KindrelSummary, MoveLibraryView, TalentTreeView { nodes, edges, points, activeCap }, ExpertiseView (19 fractions),
// EvolutionStatus { ready: boolean; checks: { label: string; ok: boolean }[]; branches: BranchPreview[]; epSurplus: number },
// LifetimeRecordView; and commands returning Result<void, LockReason>:
export type LockReason = { code: 'championshipStage'|'inBattle'|'incompatible'|'insufficient'; text: string };
// equipMove, setVariant, equipCombo, renameCombo, allocateTalent, toggleTalentActive, respec, evolve(uid, branchFormId)

// --- needed from creature-design ---
export interface FormArt { sizeClass: 'XS'|'S'|'M'|'L'|'XL'; w: number; h: number; anchor: { x: number; y: number };
  svg(pose: 'front'|'side', opts?: { flip?: boolean }): string; }

// --- needed from trainers-competition ---
// BracketView { rounds: Match[][]; thirdPlace: Match; playerPath: MatchId[] }, StageTrackerView, ScoutCard
// --- needed from world-regions ---
// RegionMapView, AreaInfo { name, regionId }, CatalogEntryView, regionEmblem(regionId): string
// --- needed from architecture-tooling ---
// router/scene host, SaveService { slots(), save(slot), load(slot), exportFile(), importFile() }, strings(id, params)
```

## 5. Code ownership

```
src/ui/kit/          tokens.ts, components/*.tsx, focus.ts, gallery.tsx
src/ui/screens/      title/, newgame/, hud/, pause/, team/, kindrel/, catalog/, bag/, map/, championship/, options/, save/, dialogue/
src/ui/battle/       layout.ts, staging.ts (sprite sizing), plates.tsx, commands.tsx, targeting.ts, log.tsx, anim.ts
src/ui/types/        typeStyle.ts, icons/*.svg.ts
src/input/           actions.ts, keyboard.ts, gamepad.ts, touch.ts, stick.ts, bindings.ts
src/ui/viewport.ts
src/strings/ui.en.ts (UI strings only; other areas own their own tables)
tests/ui/            layout.spec.ts, staging.spec.ts, contrast.spec.ts, input.spec.ts
tests/e2e/screens/   Playwright matrix specs
```

ui-ux does not edit `src/battle/engine`, `src/creatures/**` or `src/world/**`. Overworld rendering belongs to world-regions; the HUD is mounted by id.

## 6. Build tracks

Viewport matrix V used by the tests:
- 1280×720 and 1920×1080 (`wide`);
- 844×390 (`phoneLandscape`);
- 390×844 and 820×1180 (`portrait`).

Each viewport is tested at text sizes 100% and 150%.

| Track | Goal and owned files | Depends on | Acceptance tests | Model |
| --- | --- | --- | --- | --- |
| **UI-1 Foundations** | Viewport, input, focus manager, tokens, all kit components, TypeChip and icons, gallery page (`src/ui/kit`, `src/input`, `src/ui/viewport.ts`, `src/ui/types`) | Architecture scaffold; stub `FormArt` | A held Run survives 10 scene restarts (unit); gamepad and keyboard reach every kit control in the gallery; touch targets ≥ 44 CSS px; type chips pass contrast ≥ 4.5:1 and the CVD lightness check; gallery screenshots across V | Opus |
| **UI-2 Battle view** | Layout, staging, plates, commands, targeting, Calls, log, animations with motion levels (`src/ui/battle`) | UI-1; combat contracts (§4) via a fixture `BattleSnapshot` stream | For every `FormArt` fixture (XS–XL, extreme aspect ratios 4:1 and 1:3) × singles/doubles × V: sprite bounds ∩ (plates ∪ strips ∪ panel) = ∅ and height ≥ 28 dp; a plate with 7 badges shows 4 + "+3" inside its bounds; a doubles turn can be built, edited and committed with keyboard, gamepad and touch alone; a disabled Move shows its reason; motion "minimal" runs no tweens | Opus |
| **UI-3 Kindrel and team** | Team, presets, Storage, Kindrel tabs, Talent graph, evolution flow (`screens/team`, `screens/kindrel`) | UI-1; creatures-progression views (fixtures) | 8 slots and a region mark render across V; a locked stage disables every edit control with its reason; the evolution confirmation needs the hold or the second confirmation; branch cards show stat decreases; the expertise calculator shows the mean for a pair; Talent navigation by D-pad reaches every node of a 60-node fixture | Opus for the Talent graph and evolution; Sonnet for the rest (one track, split if long) |
| **UI-4 Shell** | Title, New Game, HUD, pause, Bag, Options, Save, dialogue box, toasts | UI-1; SaveService; strings | New game → overworld with all three devices; difficulty disabled in battle with its reason; the settings round-trip through save; an exported save re-imports byte-identical; the HUD avoids the touch band in portrait | Sonnet |
| **UI-5 Catalog, Map, Championship** | `screens/catalog`, `screens/map`, `screens/championship` | UI-1; world-regions and trainers-competition views | The Catalog scrolls 800 fixtures at ≥ 55 fps on a mid-range phone profile; Region filters show x/200; a 64-entrant bracket and the third-place match render on `wide`, and "My path" renders on portrait; the stage tracker shows 4 checkpoints | Sonnet |
| **UI-6 Visual QA and accessibility** | `tests/e2e/screens`, `tests/ui/contrast.spec.ts`, the overlap checker | Harness from architecture-tooling | Screenshot matrix: every screen × V × text size, with no console errors; an automated check that no interactive boxes overlap and nothing leaves the safe area; `aria-live` receives battle log lines; no flash rate above 3 per second | Sonnet |

UI-2 to UI-5 can start in parallel as soon as the UI-1 tokens and the `Button`, `Panel` and `TypeChip` components land (about the first third of UI-1).

## 7. Decisions (minor, taken)

1. Three layout classes with 960×540 and 540×960 reference frames: this formalises what worked in the MVP's `view.ts`.
2. Sprites scale by size class inside reserved stage boxes, anchored at the feet: this fixes the MVP's screen-filling sprites by construction rather than by caps.
3. Badges live inside fixed-height plates, with "+N" overflow: this fixes the MVP's hidden badges and stops layout from jumping.
4. DOM menus over the canvas (to confirm with architecture-tooling): lists, text scaling and accessibility come cheaply.
5. An explicit Commit step in doubles; optional in singles: it matches hidden simultaneous commitment without slowing singles.
6. No turn timer: fairness and accessibility.
7. A type chip is always icon + colour + abbreviation: 19 hues cannot be made safe for colour-blind players by colour alone.
8. Disabled controls always state a reason, never hide: the locks (championship, compatibility) must be readable.
9. Evolution uses a hold-to-confirm with a tap fallback: the choice is irreversible (v0.25) and must not happen by accident.
10. Unseen Catalog entries are blank, not silhouettes: no spoilers, and less art work.
11. Export and import of save files: browser storage can be wiped.
12. British spelling and sentence case: this matches the owner's writing.
13. Vocabulary "Catalog", "Storage", "Crests", "Capture": original terms (§26).
14. Slot counts are rendered flexibly (4–8 Moves, 0–3 Combos): the counts are still open (v0.32).

## 8. Questions for the owner

**Q1. Effectiveness hints on Move buttons.** This affects the challenge (R01).
- (a) Always shown.
- (b) Shown for a pair of types only once the player has seen it in battle ("learned"), with an option to show always or never.
- (c) Never shown; the player relies on the type chart screen.

*Recommendation: (b).* Knowledge feels earned without punishing new players.

**Q2. How much of the foe's state is visible.**
- (a) Foe HP and stamina as bars, with no numbers.
- (b) Full numbers for everything.
- (c) The HP bar only, with stamina hidden until revealed by the Analyse Call.

*Recommendation: (a).* Stamina is a core tactical resource, so seeing it roughly makes counterplay readable, and exact numbers stay a reward for Calls. To agree with combat.

**Q3. UI visual direction** (art direction).
- (a) Carry forward the MVP's warm paper and ink look.
- (b) A clean dark glass look.
- (c) Paper and ink with a per-Region accent colour and an ornament set.

*Recommendation: (c).* It reuses what already reads well, and supports R15's "each region feels different" at low cost.

**Q4. How the player's Kindrel faces in battle** (art direction, cost for 800 Forms).
- (a) A back view (the genre convention), which needs a second pose for every Form.
- (b) Both sides seen side-on: the foe facing left and the player's Kindrel mirrored facing right, with one pose per Form.
- (c) The front pose, mirrored for the player side.

*Recommendation: (b).* It halves the art work, suits code-drawn vector art, and the stage boxes above already assume it. creature-design must agree.

## 9. Risks

| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| The DOM-and-canvas split causes focus or input conflicts between layers | Medium | A single input service owns all events; DOM elements never call `stopPropagation` on game actions; gamepad navigation runs through the same focus manager; UI-1 tests cover both layers |
| Phone portrait battle is too cramped for doubles, plus compact plates, plus 150% text | High | Doubles in portrait use compact plates and a details sheet; the layout test fails builds; accept 125% as the portrait maximum for doubles plates if needed (an owner-visible note) |
| The stage box factors make some Forms look wrong (very long or very tall shapes) | Medium | Aspect-ratio fixtures in UI-2; creature-design can set an optional `stageScale` override within ±15%, reviewed in the line-up gate |
| Talent graph unreadable on phones | Medium | A list mode as fallback (nodes grouped by path) as well as the graph view |
| Combat or progression contracts change late | High | All UI tracks build on fixtures that satisfy the §4 interfaces; the contracts are versioned; the integrator owns the changes |
| Screen readers poorly served by a canvas game | High (by nature) | `aria-live` mirroring for the log and dialogue, with DOM menus for the rest; full support is not claimed |
| 800-Form Catalog and 64-entrant bracket are slow on low-end phones | Low–medium | Virtualised lists, lazy SVG rasterisation with an LRU cache (the MVP had `evict.ts`); fps acceptance test |
| Franchise-like look from genre layout conventions (plates top-left and bottom-right) | Low–medium | An original visual theme, the side-on staging (Q4), our own vocabulary and icons; IP review per §26 |
