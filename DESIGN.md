# DESIGN.md — Aligner Style Guide

> Derived from `design/Aligner Style Guide.dc.html` · Version 1.0 · 2026

Aligner is a calm, tactile learning game that teaches the seven principles of visual design. The system is **quiet by intention** — restrained colour, generous space, and two typefaces doing most of the work.

---

## 01 · Colour

Warm parchment foundation, a single dusty-teal accent, and a small family of muted tones for the draggable shapes. Saturation stays low throughout — nothing shouts.

### Foundation
| Token | Hex | Use |
|-------|-----|-----|
| Parchment | `#F3EEE2` | Primary background for all screens |
| Cream Surface | `#FBF8F0` | Cards, panels, sliders, raised UI |
| Parchment Deep | `#E4DAC4` | Gradient base, depth at screen edges |
| Ink | `#43403A` | Headings & primary text. Warm charcoal, never pure black |

### Ink Scale
| Token | Hex | Use |
|-------|-----|-----|
| Ink | `#43403A` | Titles |
| Ink 80 | `#5A574E` | Labels |
| Ink Soft | `#6F6A5C` | Body text |
| Ink Muted | `#9A9484` | Meta & eyebrows |

### Accent — Teal (single accent, carries meaning)
| Token | Hex | Notes |
|-------|-----|-------|
| Teal Deep | `#4F6F6A` | Text on tinted backgrounds |
| Teal | `#6E8E89` | **Primary** — buttons, active states |
| Teal Light | `#7C9C97` | Complete nodes, shapes |
| Teal Pale | `#AAC0BA` | Mountain motif mid-layer |
| Teal Muted | `#CCD7D0` | Mountain motif back-layer |

### Feedback & Shape Tones
| Token | Hex | Use |
|-------|-----|-----|
| Clay | `#C98A6E` | Error / "needs work" feedback + warm shape accent |
| Sage | `#A7B9A1` | Puzzle shape tone |
| Dusty Blue | `#9FB6BE` | Puzzle shape tone |
| Sand | `#D8C7A2` | Puzzle shape tone |

---

## 02 · Typography

Two families. **Marcellus** carries every title, label and button — almost always uppercase with wide tracking. **Jost** handles small functional text where Marcellus would feel heavy.

### Fonts
- **Marcellus** (serif) — Display, Labels, Buttons. Install: `Marcellus-Regular.ttf`
- **Jost** (sans-serif) — Body, Meta, UI. Install: `Jost-Light.ttf`, `Jost-Regular.ttf`
- React Native fallbacks: `'Georgia'` for Marcellus; system default for Jost

### Type Scale
| Role | Family | Size | Letter Spacing (em) | RN letterSpacing (px) | Line Height |
|------|--------|------|---------------------|-----------------------|-------------|
| Wordmark | Marcellus | 46 | 0.34 | 15.6 | — |
| Principle Title | Marcellus | 30 | 0.18 | 5.4 | — |
| Screen Title | Marcellus | 25 | 0.28 | 7.0 | — |
| UI Label | Marcellus | 13 | 0.16 | 2.1 | — |
| Eyebrow | Jost | 10 | 0.42 | 4.2 | — |
| Body | Jost | 14 | — | — | 24 (1.7×) |
| Status Meta | Jost | 9 | 0.28 | 2.5 | — |

**Rules**:
- Never use Marcellus below 11px
- Marcellus: uppercase + 0.06–0.42em tracking
- Jost: sentence case for prose, wide tracking for labels

---

## 03 · Iconography

Single thin line set — **1.4px stroke**, rounded caps/joins, drawn on a 24×24px grid, coloured with `currentColor`. No fills, no two-tone.

| Icon | SVG Path Summary |
|------|-----------------|
| SETTINGS | Sun/gear — circle r=3.2 + 8 rays |
| MUSIC | Two circles + staff path |
| SOUND | Speaker + two arc paths |
| LANGUAGE | Globe with meridian paths |
| CREDITS | Info circle |
| RESTORE | CCW arrow (counter-clockwise) |
| BACK | Chevron left `<` |
| CLOSE | × (two diagonal lines) |
| TROPHY | Cup shape + stem + base |
| CHECK | Polyline 4,12 10,18 20,6 |
| RESET | CW arrow (clockwise) |
| HINT | `?` in Marcellus serif |

---

## 04 · Shapes & Motif

Puzzle elements are flat primitives in muted tones. Layered triangles form the **"monument" landscape** motif (Home screen, App Icon).

### Puzzle Shapes
| Shape | Default colour | Dimensions |
|-------|---------------|-----------|
| Circle | Teal Light `#7C9C97` | 60px diameter |
| Triangle (isosceles up) | Sage `#A7B9A1` | 64×56px |
| Rounded Square | Dusty Blue `#9FB6BE` | 54×54px, r=12, rotated 8° |
| Bar (pill) | Sand `#D8C7A2` | 96×26px, r=13 |

### Monument Motif
Layered upward triangles graduated in teal shades, with a small Clay diamond above the tallest peak.

| Layer | Color | Width (px) | Height (px) | Center X (px in 390w container) |
|-------|-------|-----------|------------|----------------------------------|
| Back left | `#CCD7D0` | 300 | 256 | 186 |
| Tall center | `#AAC0BA` | 250 | 300 | 275 |
| Wide front-left | `#7C9C97` | 344 | 214 | 138 |
| Front right | `#6E8E89` | 140 | 158 | 314 |
| Diamond (clay) | `#C98A6E` | 16×16 | — | 182, bottom 286px |

In React Native: use border trick (0×0 View + `borderBottomWidth`/transparent side borders) to render upward-pointing triangles.

### Puzzle Feedback States
| State | Visual |
|-------|--------|
| Too Tight | Clay dashed border 1.5px, bg rgba(201,138,110,0.07), chip "TOO TIGHT" |
| Well Placed | Teal halo `box-shadow: 0 0 0 6px rgba(110,142,137,0.14)` + optional check |
| Target Slot | Ghosted teal dashed border 1.7px (55% opacity), bg rgba(110,142,137,0.05), "DROP" label |

---

## 05 · Components

### Buttons
| Variant | Description |
|---------|------------|
| Circle (Begin) | 96–118px circle, border 1.4px rgba(67,64,58,0.45), bg rgba(255,255,255,0.22) |
| Primary Pill | bg `#6E8E89`, color `#F6F2E8`, shadow `0 12px 22px -10px rgba(110,142,137,0.85)`, border-radius 999 |
| Tinted Pill | border rgba(110,142,137,0.45), bg rgba(110,142,137,0.10), color `#4F6F6A` |
| Ghost Pill | border rgba(67,64,58,0.20), color `#5A574E` |

### Score Meter
- Track: 6px tall, radius 4px, bg rgba(67,64,58,0.10)
- Fill: gradient 90° `#86A39E → #6E8E89` (RN: use `#6E8E89` solid as fallback)

### Slider
- Track: 4px tall, radius 3px, bg rgba(67,64,58,0.12)
- Fill: `#6E8E89`
- Thumb: 16px circle, bg Cream Surface, border 2px `#6E8E89`, shadow `0 2px 5px rgba(0,0,0,0.12)`

### Journey Nodes
| State | Size | Appearance |
|-------|------|-----------|
| Complete | 54px | bg `#7C9C97`, color `#F6F2E8`, shadow `0 6px 14px -6px rgba(110,142,137,0.7)` |
| Current | 62px | bg Cream Surface, border 2px `#6E8E89`, shadow `0 0 0 8px rgba(110,142,137,0.13)` |
| Locked | 50px | bg rgba(255,255,255,0.5), border dashed rgba(67,64,58,0.28), color rgba(67,64,58,0.34) |

### Feedback Chips
| Type | Appearance |
|------|-----------|
| Error (Too Tight) | bg `#C98A6E`, color white, shadow `0 6px 14px -5px rgba(201,138,110,0.7)` |
| Success (Balanced) | bg rgba(110,142,137,0.14), color `#4F6F6A` |

### Border Radii
| Context | Value |
|---------|-------|
| Screen frame | 46px |
| Cards / panels | 20–22px |
| Level Complete sheet | 32px |
| Pill buttons | 999px |
| Icon containers | 16px |
| Sliders / score bar | 3–4px |

### Elevation (shadows)
| Context | Shadow |
|---------|--------|
| Primary pill button | `0 12px 22px -10px rgba(110,142,137,0.85)` |
| Card (low) | `0 1px 3px rgba(0,0,0,0.05)` |
| Journey node (complete) | `0 6px 14px -6px rgba(110,142,137,0.7)` |
| Journey node (current) | ring `0 0 0 8px rgba(110,142,137,0.13)` |
| Dragged shape | `0 16px 26px -8px rgba(0,0,0,0.3)` + ring `0 0 0 4px rgba(110,142,137,0.2)` |
| Screen (outer) | `0 30px 70px -28px rgba(54,64,60,0.45)` |

---

## 06 · Design Tenets & Voice

### Tenets
1. **Space first** — The interface practises what it teaches. White space is the default; add elements reluctantly.
2. **One accent** — Teal carries meaning. Clay appears only as feedback. Colour is information, never decoration.
3. **Calm motion** — Transitions are slow and eased. Nothing flashes, bounces, or demands attention. Target: 400–600ms ease-out for screen transitions, 200ms for micro-interactions.

### Voice (English only)
| | Examples |
|-|---------|
| DO | "Give each element room to breathe." / "Nicely balanced — keep going." |
| DON'T | "WRONG! Try again!!!" — no pile-ups, scolding, jargon, or rewarding speed over understanding |

---

## React Native Implementation Notes

### Custom Fonts
Add font files to:
- `aligner/android/app/src/main/assets/fonts/`
- `aligner/ios/Aligner/` + reference in `Info.plist`

Then add `react-native.config.js`:
```js
module.exports = { assets: ['./src/assets/fonts'] };
```
Run `npx react-native-asset`. Until fonts are linked, use `'Georgia'` (iOS) / `'serif'` (Android) for Marcellus.

### Triangles (Monument Motif)
Use the 0×0 border trick (no `clip-path` in RN, no extra lib needed):
```tsx
<View style={{
  width: 0, height: 0,
  borderLeftWidth: halfWidth,
  borderRightWidth: halfWidth,
  borderBottomWidth: height,
  borderLeftColor: 'transparent',
  borderRightColor: 'transparent',
  borderBottomColor: color,
  position: 'absolute',
  left: centerX,
  top: apexY,
}} />
```

### Linear Gradients
Requires `react-native-linear-gradient` (not currently installed). Fallback: use `#EDE4D1` (parchment mid) as solid background.

### Drag & Drop
Use `PanResponder` (built-in RN). Each draggable shape gets its own `Animated.ValueXY` and `PanResponder` instance.

### Screens
| Screen | Purpose |
|--------|---------|
| HomeScreen | Start menu with wordmark + monument + BEGIN |
| JourneyScreen | 7-node journey path, progress display |
| LevelScreen | Interactive drag-and-drop puzzle |
| LevelCompleteScreen | Explanation card with effects |
| SettingsScreen | Preferences panel |
