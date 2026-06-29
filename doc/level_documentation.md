# Level Documentation

Documentation of the gameplay mechanics and design intent for each level in Aligner.

---

## Chapter I — Emphasis

**File:** `aligner/src/screens/EmphasisScreen.tsx`
**Complete screen:** `aligner/src/screens/EmphasisCompleteScreen.tsx`

### Design principle
One element should clearly dominate a composition. Emphasis is created when a single element stands apart from everything else — through size, colour, or isolation — so the viewer knows instantly where to look.

### Shapes
| Shape | Role | Size | Colour |
|---|---|---|---|
| Large circle | Hero (focal element) | 76 × 76 | Clay (`C.clay`) |
| Small circle | Background | 32 × 32 | Stone (`#BCB4A3`) |
| Small rounded square | Background | 30 × 30 | Stone (`#BCB4A3`) |
| Small bar | Background | 58 × 16 | Stone (`#BCB4A3`) |
| Small triangle | Background | 36 × 32 | Stone (`#BCB4A3`) |

The hero is visually distinct from the start: larger and warm-coloured. The four background shapes share the same muted stone tone, signalling they are secondary elements.

### Starting state
All five shapes start clustered together near the upper-centre of the canvas. The hero is indistinguishable by position alone — it blends into the group.

### Goal
Drag the hero (large clay circle) away from the cluster until it is clearly isolated. The four background shapes can remain anywhere; what matters is the distance between the hero and every other shape.

### Scoring — "FOCAL STRENGTH"
```
avgDist = average distance from hero centre to each background shape centre
score   = clamp(avgDist / 180, 0, 1) × 100
```
Score increases as the hero moves further from the group on average. It reaches 100% when the average distance to all background shapes is ≥ 180 px.

### Unlock condition (FINISH button)
```
minDist = minimum distance from hero to any other shape
isFocused = minDist > 120 px
```
The FINISH button appears only when the hero is at least 120 px away from every other shape — meaning it is unambiguously isolated, not just far from most of them.

### Feedback indicator — "BLENDS IN"
While `!isFocused`, a dashed circular frame appears around the hero with a clay-coloured chip labelled **BLENDS IN**. This tells the player the hero has not yet escaped the crowd. The indicator disappears the moment the hero clears the threshold.

### What the player learns
By physically dragging the hero out of the cluster, the player experiences why isolation creates emphasis. The composition only "reads" once one element has clear open space around it — exactly the principle the level is named for.

---

## Chapter VII — White Space

**File:** `aligner/src/screens/WhiteSpaceScreen.tsx`
**Complete screen:** `aligner/src/screens/WhiteSpaceCompleteScreen.tsx`

### Design principle
The empty area around and between elements is not wasted space. When every element has room to breathe, the composition becomes calmer, clearer, and each piece reads on its own.

### Shapes
| Shape | Role | Size | Colour |
|---|---|---|---|
| Circle | — | 60 × 60 | Teal light (`C.tealLight`) |
| Triangle | — | 64 × 56 | Sage (`C.sage`) |
| Rounded square | — | 54 × 54 | Dusty blue (`C.dustyBlue`) |
| Bar | — | 96 × 24 | Sand (`C.sand`) |
| Dot (circle) | — | 50 × 50 | Clay (`C.clay`) |

All five shapes are equals — different sizes and colours, but none designated as dominant. This contrasts deliberately with Emphasis, where one shape is visually pre-selected as the hero.

### Starting state
All five shapes start clustered near the centre of the canvas, overlapping and crowded. The canvas immediately looks cluttered.

### Goal
Drag each shape outward until every element has sufficient space around it. No two shapes should be close to each other — the entire canvas should feel airy.

### Scoring — "SIMILARITY TO SOLUTION"
```
For each unique pair (i, j):
    pairScore = clamp(distance(i, j) / 130, 0, 1)

score = average(pairScore for all pairs) × 100
```
There are 10 pairs across 5 shapes. Each pair contributes fully to the score once the centres are ≥ 130 px apart. The score reflects how well-distributed all elements are across the available space.

### Unlock condition (FINISH button)
```
isTight = any pair of shapes has centre-to-centre distance < 130 px
```
The FINISH button is hidden while any two shapes remain within 130 px of each other. All pairs must clear the threshold simultaneously.

### Feedback indicator — "TOO TIGHT"
While `isTight`, a dashed rectangular frame is drawn around whichever shapes are within range of each other, with a clay chip labelled **TOO TIGHT**. The frame updates every frame to track the tight cluster as shapes move. It disappears once all pairs are sufficiently spread.

### What the player learns
Because all shapes are equal, the player cannot solve the level by isolating one thing — every element needs attention. Spreading five shapes evenly across a canvas builds intuition for how much space a composition actually requires, and why crowded layouts feel harder to read.

---

## Relationship between the two levels

Emphasis and White Space are intentional opposites placed at opposite ends of the journey (Chapter I and Chapter VII):

| | Emphasis | White Space |
|---|---|---|
| Shape roles | 1 hero + 4 background | 5 equals |
| Starting state | Clustered | Clustered |
| Goal | Isolate one | Spread all |
| Score measures | Hero's distance from the group | Average distance across all pairs |
| Unlock condition | Hero far from every other shape | Every pair sufficiently far apart |
| Warning indicator | BLENDS IN (on hero) | TOO TIGHT (on cluster) |
| Core lesson | One element dominates | Every element needs room |

A player who has completed Emphasis understands that a focal point needs space. White Space then reframes that insight: sometimes that space should be given to *every* element, not just one.
