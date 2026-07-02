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

## Chapter II — Balance & Alignment

**File:** `aligner/src/screens/BalanceAlignmentScreen.tsx`
**Complete screen:** `aligner/src/screens/BalanceAlignmentCompleteScreen.tsx`

### Design principle
Balance is the distribution of visual weight throughout a composition. A design feels balanced when neither side of an implied axis feels heavier than the other. Alignment ensures elements are positioned intentionally so they appear connected, not randomly placed.

### Shapes
| Shape | Size | Colour | Bounding-box area (visual weight) |
|---|---|---|---|
| Large circle | 68 × 68 | Teal light (`C.tealLight`) | 4 624 |
| Wide bar | 96 × 26 | Sand (`C.sand`) | 2 496 |
| Rounded square | 52 × 52 | Dusty blue (`C.dustyBlue`) | 2 704 |
| Triangle | 60 × 52 | Sage (`C.sage`) | 3 120 |
| Small dot | 44 × 44 | Clay (`C.clay`) | 1 936 |

Shapes vary dramatically in size so the player experiences how a single large element can outweigh several smaller ones — the core insight behind visual balance.

### Starting state
All five shapes start on the **right half** of the canvas (all `startPct.x > 0.5`). The composition is visibly lopsided from the moment the level loads.

### Goal
Drag shapes across the visible centre axis until both halves of the canvas carry roughly equal visual weight. Unlike Emphasis (one special element) or White Space (spread everything), the player must make deliberate trade-off decisions about which shapes to move — two shapes can balance three, if the two are heavy enough.

### Scoring — "VISUAL BALANCE"
```
leftWeight  = sum of (w × h) for shapes whose centre is left of canvas midX
rightWeight = sum of (w × h) for shapes whose centre is right of canvas midX
total       = leftWeight + rightWeight
imbalance   = |leftWeight − rightWeight| / total   (0 = perfect, 1 = all on one side)

DEAD_ZONE = 0.02
score     = round(max(0, 1 − max(0, imbalance − DEAD_ZONE)) × 100)
```
Score is 0 when every shape is on the same side and 100 when the weight is within the 2% dead-zone of perfectly split. The dead-zone exists because these five discrete shape weights can't always be split exactly 50/50 — the best physically achievable split (~1.5% imbalance) still reads as 100%.

### Unlock condition (FINISH button)
```
isBalanced = imbalance < 0.12
```
The FINISH button appears when the heavier side carries less than 12% more visual weight than the lighter side — a perceptibly even distribution.

### Feedback indicator — "HEAVY LEFT" / "HEAVY RIGHT"
A chip appears at the top of the canvas on whichever side is heavier. It is labelled **HEAVY LEFT** or **HEAVY RIGHT** depending on current state. The chip uses its own, stricter threshold than the FINISH button: it disappears once `imbalance < 0.03`, so there's a window between 3% and 12% imbalance where the chip is already gone but FINISH hasn't appeared yet.

A permanent dashed vertical centre line divides the canvas, giving the player a visible reference for where the axis falls.

### What the player learns
By moving shapes between halves and watching the score respond, the player learns that visual weight is proportional to size — not count. A single large shape can balance three smaller ones. The level reframes the canvas as a set of two zones that must be in equilibrium, not a free field to fill randomly.

---

## Chapter III — Contrast

**File:** `aligner/src/screens/ContrastScreen.tsx`
**Complete screen:** `aligner/src/screens/ContrastCompleteScreen.tsx`

### Design principle
Contrast is the intentional difference between elements that makes them distinguishable. It can be created through colour, size, shape, typography, or brightness. Without contrast, everything competes equally for attention and the hierarchy collapses.

### Shapes
| ID | Type | Size | Colour | Role |
|---|---|---|---|---|
| `bigCircle` | Circle | 68 × 68 | Teal light | Large |
| `wideBar` | Bar | 88 × 22 | Sand | Large |
| `bigTri` | Triangle | 62 × 54 | Sage | Large |
| `tinyCirc` | Circle | 22 × 22 | Clay | Small |
| `tinyTri` | Triangle | 22 × 20 | Dusty blue | Small |
| `tinyBar` | Bar | 38 × 12 | Teal deep | Small |

There are two distinct size tiers: three large shapes (62–88 px) and three small shapes (20–38 px). The size gap is deliberate — the contrast should be immediately legible once a large and small shape are placed side-by-side.

### Starting state
All six shapes start scrambled together in the upper-centre of the canvas, mixed between large and small with no visible pairing. The composition looks uniform because proximity makes it hard to compare differently-sized elements.

### Goal
Bring each large shape close to a small shape. Contrast only reads when different-sized elements are placed near each other — the comparison is what creates the visual distinction. No specific pairing is required; any large+small pair counts.

### Scoring — "CONTRAST SCORE"
```
SCORE_RANGE = 200
TOUCH_DIST  = 50   (px — approx. touching distance between shapes)

For each large shape L:
    d = minimum centre-to-centre distance from L to any small shape
    contribution = max(0, 1 − max(0, d − TOUCH_DIST) / SCORE_RANGE)

score = round(avg(contributions for all larges) × 100)
```
Every distance up to 50 px (i.e. shapes physically touching) counts as a full 100% contribution, so the player doesn't need pixel-perfect overlap. Score falls off linearly beyond that and reaches 0% once a large shape is 250 px (50 + 200) or further from every small shape.

### Unlock condition (FINISH button)
```
PAIR_THRESHOLD = 100 px (centre-to-centre)

isContrasted = all large shapes have at least one small shape within PAIR_THRESHOLD
```
When all three large shapes are within 100 px of any small shape, FINISH appears. At that threshold, each large+small pair is clearly in the same visual neighbourhood — the viewer can directly compare their sizes.

### Feedback indicator — "LOW CONTRAST"
While `!isContrasted`, a clay-coloured pill chip labelled **LOW CONTRAST** appears at the top centre of the canvas. It disappears the moment all three large shapes are paired. Unlike Emphasis (indicator on one shape) and Balance (indicator on the heavy side), the Contrast indicator is global — it reflects the state of the whole composition, not a single element.

### What the player learns
By physically dragging small shapes next to large ones, the player experiences why proximity creates contrast. A huge shape alone on one side of the canvas doesn't contrast with anything — but the instant a tiny shape appears beside it, the size difference snaps into focus. This mirrors how designers use contrast in real layouts: large headlines next to small body text, bold CTAs beside subtle supporting copy.

---

## Chapter IV — Repetition

**File:** `aligner/src/screens/RepetitionScreen.tsx`
**Complete screen:** `aligner/src/screens/RepetitionCompleteScreen.tsx`

### Design principle
Repetition creates consistency by reusing the same visual element throughout a composition. Colours, shapes, sizes, spacing — when any of these repeat, users quickly recognise the pattern as intentional. That recognition builds familiarity, reinforces brand identity, and makes a design feel unified rather than accidental.

### Shapes
| ID | Type | Size | Colour | Family |
|---|---|---|---|---|
| `a1` | Circle | 44 × 44 | Teal light | A |
| `a2` | Circle | 44 × 44 | Teal light | A |
| `a3` | Circle | 44 × 44 | Teal light | A |
| `b1` | Rounded square | 40 × 40 | Clay | B |
| `b2` | Rounded square | 40 × 40 | Clay | B |
| `b3` | Rounded square | 40 × 40 | Clay | B |

All shapes within a family are visually identical — same type, same colour, same size. This mirrors the design-world reality where repeated elements (buttons, headings, icons) are defined by a shared style, not unique appearances.

### Starting state
All six shapes are scattered across the canvas with the two families interleaved. The canvas looks random and has no visible pattern — exactly the starting state for any undesigned layout.

### Goal
Cluster each family together. When the teal circles form a tight group and the clay squares form a separate tight group, the repetition becomes immediately legible: the viewer sees "these three are the same element repeating."

### Scoring — "PATTERN SCORE"
```
IDEAL_A       = 44 px   (family A's own diameter — circles touching)
IDEAL_B       = 40 px   (family B's own size — squares touching)
SCORE_FALLOFF = 150 px  (distance from ideal at which a group's score → 0)

For each family G (using its own IDEAL distance):
    avgDist    = average centre-to-centre distance across all pairings within G
    groupScore = max(0, 1 − |avgDist − IDEAL| / SCORE_FALLOFF)

score = isGrouped ? 100 : round(avg(groupScoreA, groupScoreB) × 100)
```

Each family scores against its *own* natural touching distance (44 px for the 44 px circles, 40 px for the 40 px squares), not a shared constant — the score peaks when same-family shapes are just touching and decreases both when they are too far apart (scattered) and when they are perfectly overlapping (stacked). Once the FINISH condition below is met, the score is hard-clamped to 100% — otherwise physics micro-jitter would keep `avgDist` from ever landing exactly on the ideal value.

### Unlock condition (FINISH button)
```
CLUSTER_THRESHOLD = 90 px

isGrouped = maxPairwiseDist(familyA) < CLUSTER_THRESHOLD
         && maxPairwiseDist(familyB) < CLUSTER_THRESHOLD
```
FINISH appears when every shape is within 90 px of every other shape in its family — a visibly tight cluster for both families.

### Feedback indicator — "NO PATTERN"
While `!isGrouped`, a clay pill chip labelled **NO PATTERN** appears at the top centre of the canvas. It disappears the moment both families are clustered. The indicator is global (not attached to individual shapes) because the problem is the composition as a whole, not any single element.

### What the player learns
Scattered, the six shapes look random — the viewer has no way to know whether their similarities are intentional. Clustered, the repeated element snaps into focus: three teal circles, three clay squares. The player experiences why designers use the same button style throughout an interface: repetition is the mechanism that turns individual elements into a recognisable system.

---

## Chapter V — Proportion

**File:** `aligner/src/screens/ProportionScreen.tsx`
**Complete screen:** `aligner/src/screens/ProportionCompleteScreen.tsx`

### Design principle
Proportion describes the relationship between the sizes of design elements. It determines visual importance — larger elements naturally attract more attention than smaller ones. A proportionally considered layout creates a clear hierarchy so the viewer knows, without thinking, which element matters most, which is secondary, and so on down to the smallest detail.

### Shapes
| ID | Type | Size | Colour | Hierarchy rank |
|---|---|---|---|---|
| `hero` | Circle | 72 × 72 | Teal light (`C.tealLight`) | 1 — primary (most important) |
| `sec` | Rounded square | 52 × 52 | Sand (`C.sand`) | 2 — secondary |
| `ter` | Triangle | 50 × 44 | Sage (`C.sage`) | 3 — tertiary |
| `quat` | Bar | 46 × 12 | Dusty blue (`C.dustyBlue`) | 4 — supporting |
| `qui` | Circle | 22 × 22 | Clay (`C.clay`) | 5 — detail (least important) |

The size gaps are intentional and large: 5 184 → 2 704 → 2 200 → 552 → 484 px² in bounding-box area. The visual importance of each shape is immediately legible even before the player interacts with the level.

### Starting state
All five shapes start in the **wrong** vertical order: the smallest shape (`qui`) is near the top, and the largest shape (`hero`) is near the bottom. Every pairwise ordering is inverted — the score starts at 0%. The player immediately sees that something is wrong.

### Goal
Drag shapes into a vertical hierarchy: largest at the top, smallest at the bottom. The player is free to place shapes anywhere on the canvas horizontally; only vertical position relative to each other matters.

### Scoring — "HIERARCHY SCORE"
```
SHAPE_BY_RANK = ['hero', 'sec', 'ter', 'quat', 'qui']  (largest → smallest)
TOTAL_PAIRS   = C(5, 2) = 10

For each pair (rank i, rank j) where i < j:
    yi = centreY of the LARGER shape (rank i)
    yj = centreY of the SMALLER shape (rank j)
    correct = yi < yj   (larger shape is HIGHER on canvas)

score = round((correct count / 10) × 100)
```

Score is 0% when every shape is placed in reverse size order, and 100% when every larger shape sits above every smaller shape in the composition.

### Unlock condition (FINISH button)
```
FINISH_CORRECT_PAIRS = 9 of 10 pairs in correct order
```
The FINISH button appears when at least 9 of the 10 pairwise orderings are correct. This threshold allows one adjacent pair (e.g., `sec` and `ter`) to be at roughly the same height without blocking completion — a design that is 90% correct is a well-proportioned layout.

### Feedback indicator — "NO HIERARCHY"
While fewer than 9 pairs are in correct order, a clay-coloured pill chip labelled **NO HIERARCHY** appears at the top centre of the canvas. It disappears the moment the arrangement reaches the FINISH threshold. Like the Contrast and Repetition indicators, this chip is global — it reflects the state of the whole composition.

### What the player learns
By physically dragging the largest shape to the top and the smallest to the bottom, the player experiences why size communicates importance. The canvas becomes a page: the hero circle reads as a headline, the rounded square as a subheading, the triangle as a section, the bar as body text, and the tiny dot as a footnote. The hierarchy is built not through colour or isolation, but through size alone.

---

## Chapter VI — Movement

**File:** `aligner/src/screens/MovementScreen.tsx`
**Complete screen:** `aligner/src/screens/MovementCompleteScreen.tsx`

### Design principle
Movement controls how the viewer's eyes travel across a design. Good movement creates a natural reading flow. In Western cultures, audiences unconsciously follow a Z-pattern: the eye starts at the top-left, sweeps to the top-right, cuts diagonally down through the middle, then sweeps across to the bottom-right. Designers who place key elements along this path guide attention without the viewer realising it.

### Shapes
| ID | Type | Size | Colour |
|---|---|---|---|
| `circle` | Circle | 52 × 52 | Teal light (`C.tealLight`) |
| `square` | Rounded square | 44 × 44 | Sand (`C.sand`) |
| `triangle` | Triangle | 54 × 46 | Sage (`C.sage`) |
| `bar` | Bar | 72 × 18 | Dusty blue (`C.dustyBlue`) |
| `dot` | Circle | 32 × 32 | Clay (`C.clay`) |

Five shapes — one per waypoint. All shapes start in the upper-centre of the canvas, well away from the waypoints so no target activates at rest.

### Waypoints
Five faint circular targets mark the Z-pattern reading path on the canvas. Between each consecutive pair of waypoints a directional arrow is drawn, making the intended reading flow immediately visible.

| Waypoint | Position | Role in Z |
|---|---|---|
| A | Top-left (14%, 15%) | Entry point — where the eye enters |
| B | Top-right (81%, 15%) | Eye sweeps right along the top |
| M | Centre (49%, 47%) | Diagonal midpoint — eye crosses here |
| C | Bottom-left (17%, 79%) | Eye arrives at the lower-left |
| D | Bottom-right (83%, 79%) | Exit point — the call-to-action |

Each waypoint starts as a faint circle and turns solid teal when a shape settles within 50 px of its centre. The four arrows (A→B, B→M, M→C, C→D) are dim until both of their endpoint waypoints are filled, at which point they brighten and show a solid arrowhead — revealing the Z-path one segment at a time as the player builds the composition.

### Starting state
All five shapes start in the upper-centre of the canvas. No waypoint is activated and all arrows are dim. The Z-path is invisible until the player starts placing shapes.

### Goal
Drag each of the five shapes to one of the five waypoints. Assignment is automatic: the level uses a brute-force optimal assignment (120 permutations of 5 shapes × 5 waypoints) so the player can place shapes in any order without deciding "which shape belongs where." As each waypoint lights up, its outgoing arrow segment brightens, giving incremental feedback on the path being built.

### Scoring — "FLOW SCORE"
```
For each of the 120 shape→waypoint permutations:
    totalDist = sum of distances (shape centre → its assigned waypoint centre)

Best assignment = the permutation with minimum totalDist
avgDist = bestTotalDist / 5

DEAD_ZONE = 2   (px)
score = min(100, round(max(0, 1 − max(0, avgDist − DEAD_ZONE) / 210) × 100))   (SCORE_RANGE = 210 px)
```

Score is near 0% when all shapes are clustered at the canvas centre, and 100% once every shape is within ~2 px of its waypoint (a small dead-zone so physics settling doesn't prevent a perfect score).

### Unlock condition (FINISH button)
```
FINISH_DIST = 50 px

isFlowing = all five shapes within FINISH_DIST of their assigned waypoints
```
The FINISH button appears when all five waypoints are occupied and the complete Z-path — all four arrow segments glowing — is formed.

### Feedback indicator — "NO FLOW"
While `!isFlowing`, a clay pill chip labelled **NO FLOW** appears at the top centre of the canvas. It disappears the moment all five waypoints are filled. The arrows provide more granular feedback (each segment lights up independently), so the player can see progress even before the chip disappears.

### What the player learns
As the player drags shapes into position, the Z-path reveals itself one arrow at a time. By the time all five waypoints glow and the four arrows are solid, the player has physically traced the canonical western reading pattern and experienced why it feels natural. The arrows make the abstraction concrete: this is the route the viewer's eye will take, and every design element along it will be seen in sequence.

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

## Level comparison

| | Emphasis (I) | Balance & Alignment (II) | Contrast (III) | Repetition (IV) | Proportion (V) | Movement (VI) | White Space (VII) |
|---|---|---|---|---|---|---|---|
| Shape roles | 1 hero + 4 background | 5 shapes of varied size | 3 large + 3 small | 2 families of 3 identical | 5 shapes at clearly different sizes | 5 shapes, one per Z-waypoint | 5 equal shapes |
| Starting state | All clustered centre | All on the right half | All scrambled centre | Two families interleaved | Size order completely reversed (smallest at top) | All in upper-centre, no waypoints filled, arrows dim | All clustered centre |
| Goal | Isolate the hero | Split weight across centre axis | Pair each large with a small | Cluster each family together | Arrange all shapes largest-at-top to smallest-at-bottom | Place each shape at one of the five Z-pattern waypoints to light up all four arrows | Spread all shapes apart |
| Score metric | Hero's avg distance from group | 1 − imbalance of left/right weight | Avg proximity of large to nearest small | Avg within-family distance vs ideal | Fraction of pairwise size-orderings that are correct vertically | 1 − avg distance from shapes to their optimal waypoint assignment (120 perms) | Avg of all 10 pair distances |
| Unlock condition | Hero > 120 px from every other shape | imbalance < 12% | Every large within 100 px of a small | Max within-family dist < 90 px | ≥ 9 of 10 pairwise orderings correct | All 5 shapes within 50 px of their waypoints | Every pair > 130 px apart |
| Warning indicator | BLENDS IN (on hero) | HEAVY LEFT / HEAVY RIGHT | LOW CONTRAST (top centre) | NO PATTERN (top centre) | NO HIERARCHY (top centre) | NO FLOW (top centre) + dim arrows | TOO TIGHT (on cluster) |
| Core lesson | One element dominates through isolation | Weight must be distributed evenly | Difference reads only through proximity | Same element grouped = recognisable pattern | Size communicates importance — bigger = higher in hierarchy | The Z-pattern is how eyes scan — arrows reveal the path as each waypoint lights up | Every element needs breathing room |

### Conceptual arc
These seven levels form an evolving understanding of visual composition. **Emphasis** (I) teaches that isolation creates importance. **Balance & Alignment** (II) teaches that visual weight must be distributed evenly. **Contrast** (III) teaches that difference requires proximity to read. **Repetition** (IV) teaches that sameness, when intentional and grouped, becomes a system. **Proportion** (V) teaches that size alone can establish a visual hierarchy — the largest element is the most important. **Movement** (VI) teaches that the Z-pattern is the canonical western reading path and that placing elements along it guides the viewer's eye without them realising. **White Space** (VII) teaches that every element needs open space to breathe. Together they cover the fundamental tensions a designer navigates: what stands out, what feels stable, what differs, what repeats, what dominates by size, where the eye travels, and what breathes.
