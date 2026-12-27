# The fine rig (js/rig.js)

Each family member is moved by 11 physics parts (`ragdoll.js`): pelvis, chest, head, uArmL/R, lArmL/R, uLegL/R and lLegL/R. They also have ragdoll.js's own extra bones: handL/R, 6 finger bones per hand, footL/R and, with a long dress, a skirt panel.

The fine rig adds 67–69 bones between those parts:

- rings of bones round every joint
- twist bones down each arm and leg
- helpers

That makes 95–97 bones per person, up from 26–28 (113–115 with the re-cut hands below). Each fine bone is worked out every frame from the parts, hands and feet as they are. Nothing animates a fine bone directly. Anything that moves the parts moves them too: the walk, the ragdoll, sitting and grips.

## Driving it (for gait.js, character.js, life.js, habits.js, squad.js)

- Keep driving the parts exactly as now:
  - `r.pose`, FK and the ragdoll for the parts
  - `r.handPose[lArmL|lArmR].q` for the wrist turn, plus `.curl` and `.mid`
  - `r.footPose[lLegL|lLegR].q` for the ankle
- The rig spreads the parts' movement out by itself:
  - The spine bends over 5 bones and the neck over 3.
  - A turn of the hand (`handPose.q`) twists the forearm over 3 bones.
  - A turn of the upper arm or thigh about its own length twists it over 3 bones, so the shoulder and hip never wrap.
  - A turn of the foot twists the shin.
- `r.rig` exists only on a scan model. It is `null` on procedural bodies, `rigid` models and with `?rig=0`. Always guard: `if (r.rig) ...`.
- `r.rig.params`: these may be set every frame.
  - `breath`: `null` breathes on its own, at 15–18 breaths a minute. A number from 0 (out) to 1 (in) holds the breath there. For example, use 1 for a gasp and a quick 0..1 for panting.
  - `jaw`: 0 is closed and 1 is open (about 17°), about a hinge in front of the ears. Only the chin and lower lip move, fading out halfway up to the nose (measured from each scan). Where the automatic measure fails, the nose and chin are given by hand in family.js (`modelBody.face`, Karen's). Use it for chewing (Feed Nan), talking or a yawn. It defaults to 0.
  - `smile`: 0 to 1. It lifts and rounds the cheeks.
- `r.rig.pose[boneName] = THREE.Quaternion`: an extra local turn on one fine bone, about its own joint. Only that bone's skin moves; there is no hierarchy. Use it for small extras. For a shrug, `pose.clavicleL` turns about the inner end of the collarbone, so a turn about +z lifts the left shoulder (−z on the right). The clavicles carry up to 90% of the top of the shoulder. Use the parts for anything big.
- `r.rig.drawnAt`: when the mesh was last drawn (`performance.now()`). The springs only run for people drawn in the last 0.6 s.

## The bones

Bone indices: first ragdoll.js's parts (in `defs` order), then its extra bones, then the fine bones in the order below. `r.rig.names[i]` gives the name of bone `i`, and `r.rig.partOf(i)` gives its body part label.

### Rings round a joint

Kind `fan`. Each is turned `t` of the way from P to C, about the joint.

| joint | bones | from → to |
|---|---|---|
| waist | spine1..5 | pelvis → chest |
| neck | neck1..3 | chest → head |
| shoulder | clavicleL/R (t = .12), shoulderL1..3 / shoulderR1..3 | chest → uArmRoll |
| wrist | wristL1..2 / wristR1..2 | wristRoll → hand |
| hip | hipL1..3 / hipR1..3 | pelvis → thighRoll |
| knee | kneeL1..3 / kneeR1..3 | uLeg → lLeg |
| ankle | ankleL1..2 / ankleR1..2 | ankleRoll → foot |

### Twist bones

Kinds `swing` and `twist`. Each takes part of the turn about the limb's own line.

| limb | bones | twist share |
|---|---|---|
| upper arm | uArmRoll (the arm's swing without its twist), uArmTwist1, uArmTwist2, then uArm | 0, ⅓, ⅔, 1 |
| forearm | lArm, forearmTwist1, forearmTwist2, wristRoll | 0, ⅓, ⅔, 1 of the hand's twist about the elbow-to-wrist line |
| thigh | thighRoll, thighTwist1, thighTwist2, then uLeg | 0, ⅓, ⅔, 1 |
| shin | lLeg, shinTwist1, shinTwist2, ankleRoll | 0, ⅓, ⅔, 1 of the foot's twist about the knee-to-ankle line |

### Helpers

- `patellaL/R`: pushes the kneecap forward as the knee bends.
- `toesL/R`: the toes stay flat as the heel lifts, on the foot that's down. Lisa and Sophie have none (`rigidFeet`).
- `breath`: the chest swells a little.
- `belly`: a soft spring that lags a jolt by up to 1.2 cm. It is the only simulated bone in stage 1.
- `jaw`, `cheekL`, `cheekR`: driven by `params`.
- **Eyelids** (`r.rig.lids.set(0..1)`, from motion.js's blink): no bones. Nothing is drawn while the eyes are open.
  - Each eye is found once on the face (`measureEyes`: an eye-shaped window slid over the skin's picture either side of the nose; `modelBody.eyes` can narrow the search or give them by hand).
  - Then the opening's own shape (`eyeShapes`): the picture round the eye laid out front on at 0.5 mm a pixel, what isn't skin (darker or greyer than the skin round it) joined up from the middle, its corners, its slope and the curve of its top and bottom lines. It's an almond: the lines' heights go as (1 − u²)^0.7 on top and ^0.85 underneath. Where the picture's too faint (only the iris shows), a usual opening round the iris. `modelBody.eyes.shape: { L: { hw, hu, hl, dx, dy, tilt } }` gives it by hand, in metres from the eye's middle (Karen's and Michael's).
  - The lid's colour is the skin 1–4.5 mm above the top line, in three across (by the nose, the middle, the outside), blended along the lid, and never more than 3% lighter than the skin in a ring just outside the opening.
  - Hand-set shapes (`modelBody.eyes.shape`, either eye on its own) are used for Karen, Michael, Paul, Jimmy's right eye, Sophie's right eye and Joan's left eye, where the picture's too faint or the scan's turned.
  - The shader (ragdoll.js, `uEyeA0/1`, `uEyeB0/1`, `uLidCs`) brings the lid's edge down from just over the top line to just over the bottom one. Every edge is soft. The lid is shaded round the eyeball, with a faint crease where the top of the opening was, a curved lash line along its edge (thickest in the middle) and the lashes' soft shadow just under it. Closing, it also covers further up, over the lashes painted along the top of the opening. It's lit with its own rounded normal (`vLidN`: an ellipsoid over the eye, carried through the skinning), not the scan's sculpted fold, which had shown as a pale almond with dark edges on Michael.

### Fingers and thumbs

(Since 2.48.40 the family's fingers are marked by hand-checked data, `js/xmas/fingermarks.js`, and what follows is only for a model without marks. Sophie's skirt is part of her model again, on the hem chains, not the cloth of `js/skirt.js`: see `tools/legs.md`.)

The hands are re-cut from each scan's own shape (`js/segment.js` `handCut`). The hand is laid flat on the palm's plane at a millimetre a pixel and measured outward from the middle of the palm. Each finger and the thumb stays a piece of its own back down to the web where it meets the next (a merge tree), so the cut follows the real gaps between the fingers. Each finger gets its own line, its knuckle (a quarter of its length back into the hand from the web) and two further joints (at 47% and 76% from the knuckle to the tip). The thumb's three joints are its root by the wrist, the joint at the web and the one between.

On a re-cut hand, ragdoll.js's bones per hand are (in `extraBones` order after `handL/R`):

| bones | kind (`extraBones`) | driven by |
|---|---|---|
| `indexL1..3` / `indexR1..3` | `fingers`, `finger: 'index'` | `handPose.index`, else `handPose.curl` |
| `middleL1..3` / `middleR1..3` | `middle` | `handPose.mid` |
| `ringL1..3` / `ringR1..3` | `fingers`, `finger: 'ring'` | `handPose.ring`, else `handPose.curl` (new) |
| `pinkyL1..3` / `pinkyR1..3` | `fingers`, `finger: 'pinky'` | `handPose.pinky`, else `handPose.curl` (new) |
| `thumbL1..3` / `thumbR1..3` | `thumb` | `handPose.thumb`, else `min(0.6, 0.75 × curl)` (new) |

- Each finger bends about its own line at its own joints: `handAxes[side].f[finger] = { k, j2, j3, bend }` (the knuckle, the two joints, and the axis a positive turn curls the finger towards the palm about). The thumb's is `handAxes[side].thumb = { c, k, j, bend }`.
- The knuckle takes 0.55 of `curl × 1.55` rad, the middle joint 0.7 and the last joint 0.5, as before. The thumb's three joints take 0.5, 0.6 and 0.8 of its value in radians.
- `handAxes[side].knuckle`, `.joint2` and `.joint3` are still there (the middle finger's lengths) for anything that works out a curl on its own, such as the grip fit in habits.js. That fit still treats the ring and little fingers as the index finger (kind `fingers`, `1 + seg`), and the thumb as part of the hand. To have the thumb touch a prop, give `thumb` its own code in `handData`, curl it in `curlHand` about `handAxes.thumb`, and set `handPose.thumb` from the fit.
- Found on Joan, Lisa, Michael, Paul and Jimmy (both hands), and on Sophie's left hand. Karen's and Charli's scans (arms down, hands curled or under hair) and Sophie's right hand can't be cut cleanly. They keep the even split of `indexX1..3` (index, ring and little fingers together) and `middleX1..3`, with no thumb bones, so check `handAxes[side].thumb` before using one. `r.handCutInfo` says which hands were cut.
- Either way, the skin at each finger joint is shared by the two segments over a band about a quarter of a segment wide, and nothing is cut away, so a curled finger stays whole.

### Thumbs that oppose, finer fingers

- `handAxes[side].thumb.opp`: the thumb also swings across in front of the palm about its base (`handPose.opp`, radians). The grip fit tries it both ways and keeps the least that brings the thumb's pad onto what's held.
- `handAxes[side].thumb.sw` and `.roll`: the thumb's base also **swings across the palm** (about the palm's normal through its root, towards the index fingertip) and **rolls** its pad round to face the fingers as it goes (`THUMB_ROLL` = 0.8 of the swing, ragdoll.js), from `handPose.swing` (radians, 0 to about 1). The order at the root is opposition, swing, roll, then the bend. Without it Lisa's thumb pad couldn't come within 58 mm of her first fingertip.
- `thumbMeet` (habits.js): once a hand, the opposition, swing, bend and finger curl that bring the thumb's pad onto the first fingertip (and near the middle one). A small thing (up to 2 cm across) is also tried held right there, a real pinch; the thumb's search runs round those values. On anything else the swing is only tried up to 0.5, and kept only if it helps.
- The thumb's share of the skin is smoothed over the skin round its base, up to just past its knuckle (`handWeights`, 14 passes, welded seams kept together), easing back to the unsmoothed share over the 2 cm past the knuckle so there's no step where the smoothing ends. A hand whose skin there is coarse (edges over 12 mm, Paul's) keeps the smoothing ending 12 mm past the knuckle instead: over an edge or two the easing only stretched it more. A hand can also have its own easing (`modelBody.thumbEase: { lArmL: [from, to] }`, metres past the knuckle): Lisa's left eases over 6–16 mm, which keeps its fold as good as before without stretching it more at a full swing. At a pinch the worst 1% of edges there stretch 1.8–3.6 times (before smoothing it was 1.9–5.6), and nothing stretches more than about 3.5 times except on Sophie's left hand.
- Something small held in the fingers (a sweet, a stem) is also tried as a pinch: nearer the thumb and lifted off the palm, scored on the thumb, first and middle fingers only, the ring and little fingers curling in under.
- `modelBody.fineFingers` (Paul's older scan): each finger and thumb triangle is cut in four at skin time (`subdivFingers`, rounded out between the corners' normals, weights halfway), so a curled finger stays round. Kept in the finished-skin cache.

## The elbow

The elbow has no ring of bones. With one, the skin measured more stretched at a hard bend than without, so the elbow bends as the skinning made it. The upper-arm twist starts 40% of the way down the arm (the same for the thigh). The forearm and shin twist start a quarter of the way down and build towards the wrist and ankle.

## Skin weights

`refineSkin` runs once when a person is skinned. The result is kept in the finished-skin cache, keyed on `js/rig.js` too. Every hand-tuned weight is kept and only spread further:

- A point shared between two parts at a joint goes onto that joint's ring, at its share of the way round.
- A point on one limb part alone goes down that part's twist bones, by how far along the part it is.
- Helpers take a smooth share of the points in their patch.
- A long dress's panel is left as it was. It gets its own chains in stage 2.

### Shorts' hems at the knee (`js/segment.js` `hemSplit`)

Before the fine weights, each triangle round the knee is told apart as cloth or skin by its colour in the scan's picture (the skin's colour is measured down the shin, the cloth's up the thigh). All of the cloth goes with the thigh, so the shorts don't bend at the knee. The skin is the shin's, blending in from the hem's edge over 6 cm of skin, measured over the skin's surface. Nothing is stretched across the hem, so no shards of skin poke out under it. `r.hemInfo` says what was found on each leg. Legs whose skin and cloth look alike (jeans, leggings) and hems below the knee (Charli's skirt) are left as they were.

Each point still has at most 4 bones, so the graphics cost per vertex is unchanged. The bone texture grows from 28 to about 115 matrices.

### Arms fused to the body (`modelBody.armSplit`, `js/segment.js` `armSeparate`)

Charli's scan was taken with her arms against her sides, so the inside of each arm and the side of her body were one surface. Lifting an arm dragged dark webs from the arm to the waist, and pulled strands of hair with it.

- Below the armpit (`armSplit` × the height under the shoulder joint, 0.07 for Charli), the skin between the upper arm and the chest is no longer kept joined.
- Each point there is told apart by which way it faces. A point facing out from the arm's middle line belongs to the arm. A point facing back at the arm belongs to the side of the body.
- The triangles between them are kept twice, once on the body and once on the arm (`capCuts`). Lifting the arm opens no hole on either side, and both keep the scan's own picture.
- Skin the arm hid in the scan was coloured by the scanner's guess, often the colour of the hair. That skin takes the picture of the nearest skin of its own part that could be seen. The search runs across the texture's own pieces, so no triangle spans two of them.
- There are no new bones. `r.armSplitInfo` and `r.armSplitTris` record what was done.

## Cost

`rig.update` takes about 0.02 ms per person per frame on the test machine, warmed up, and about 0.05 ms for someone with a skirt (all 8 people: about 0.34 ms with the three skirts' springs). People off-screen and far away update every other frame, as before (`main.js updateCast`).

## Stage 2: the skirt's hem (built)

Lisa, Sophie and Joan (anyone with a long dress, `modelBody.skirt`) have a hem ring: 12 chains round the dress, each with 5 points from just under the hips (`ys[0]`) down to the hem.

- **Bones:** `skirt<k>_<j>`, kind `cloth`, 60 of them. `k` = 0..11 runs round from the front (+z) towards +x; `j` = 0..4 runs from the top down. That makes 164–175 bones for those three. `r.rig.names` and `PART_OF` put them in `skirt panel`.
- **Measured once** (`measureHem`, in the finished-skin cache as `r.hemRing`):
  - each point sits on the outside of the cloth at its height;
  - where the skinning carries each point comes from the weights of the nearest bit of dress;
  - each leg (thigh, shin) gets a collision capsule: as thick as the leg's own skin, but never reaching the dress as it stands.
- **Skin:** the dress below `ys[0]` (any point with at least 15% on the dress panel) goes wholly onto the chains, the two either side round the dress and the two points either side down them. The waist above stays as it was, so the top ring meets it exactly.
- **Each frame** (`Rig.hemStep`):
  - every point is pulled towards where the skinning would carry it: firmer high up, looser at the hem;
  - it keeps its inertia, so the hem lags a start and swings on after a stop or a turn;
  - it is kept its length from the point above;
  - it is pushed off the legs, and never gets nearer a leg than where it should hang;
  - it never moves faster than 1.2 m/s against where it should hang;
  - neighbouring chains never spread more than 1.3 times as far apart as at rest, so the cloth can't fan out into a stretched panel;
  - it is never more than 7% of the height from its target, and only as far as it hangs off the nearest leg's skin (a dress hanging close round the calf can't be left behind for the knee to come through). Close round the legs, then, the dress stretches only as much as the skinning itself makes it; the springs add none.
- **Turning:** a point turns as the dress would hang. The spring's own lag only shifts the cloth, so the dress's inside between the legs can't swing out through it.
- **Sitting:** each point also has where it would be carried by the legs alone (`w2`: the thigh above the knee, the shin below, on its own side). As a thigh lifts from about 46° to 75° from the hips, the points on its side move over to that, so the dress lies along the lap and down over the shins. Walking and running never lift a thigh that far, so they hang as before. When the knee is well inside the dress, the chains get a point at knee height, so the cloth bends there when sitting instead of cutting a straight line from the hips to the hem.
- **A tight dark dress (Sophie):** which points are dress and which are leg is decided by the colour of the picture, not by how the skinning happened to fall (bits of the dress lying against a shin had gone with the shin and left holes when she sat). Sitting, each chain is kept at least as far off the legs' bone lines as it hangs standing, plus a centimetre and a half, on its own leg's side only, so a bent knee can't come through between the chains. Walking it hangs as before.
- **The skin round the hips** (`refineSkin`, once): the hips' and the dress's share is kept to above about 15 cm under the hip joint, the legs' to below a few centimetres over it, and the chest's to over it. Then the hips' share against the legs' is smoothed over the skin for 40 passes (each point keeps how its legs' share splits between the two legs). Below the chains' top, the dress's and the hips' share left on points that aren't on the chains goes to the legs, and the dress's thigh share below the knee goes to the shin. The chains' top ring takes the waist's smoothed weights, so it meets the waist exactly.
- **Who runs it:** only people drawn in the last 0.6 s (`drawnAt`); anyone else's hangs where the skinning puts it. A jump of more than 0.4 m (a teleport, sitting down from across the room) snaps it, and it runs at the person's update rate (every other frame far away or off screen).
- **The hem's inner rim** (`chainW`): the bottom of a dress folds in near its middle, and points there sit at very different angles round the dress. By angle alone, neighbours went with chains on opposite sides and the tiny triangles between them stretched 5–8 times when she strode. Not for a dress split up the side (Sophie's), whose flaps hang free. A point on the bottom row within 60% of the ring's radius of the middle now also follows the chains across from it, half and half at the very middle, fading back to the plain rule at the edge.
- **The strip between the ankles** (`ankleStrip`, once, after `hemSeams`): Lisa's scan joins her ankles with a little web of skin, weighted half to each shin, which stretched up to 15 times when she strode. Below the knees, any point shared by the two legs goes wholly to its nearer leg (each bone to its own on that side). A triangle touching the web with corners on both legs is left out: it sits hidden between the ankles, inside the dress. Joan's knees touch higher up and are left alone.
- **The legs under a tight dress** (`underlay`, family.js `underlay: true`; Sophie had it until her skirt was rebuilt as cloth, Stage 3 below, and no one uses it now): Sophie's scan has almost nothing of her right thigh under the dress, and a patch of the far knee's skin that the scanner caught under the cloth poked through it in a W when she sat.
  - A tube round each leg from the hips to 40% of the way down the shin: 16 round, 8 thigh rows, the knee and 4 rows below it, closing in at its end inside the shin. It is centred on circles fitted to the leg's own skin, or the other leg's mirrored, then on a straight line, and sits just inside the dress.
  - It is skinned to the thigh and shin (blended at the knee) through the same fine weights as the body.
  - It is coloured from the leg's own skin seen through the slit. A thigh that no slit shows is the dress's dark colour instead, so a fold in the lap doesn't read as a hole.
  - It is drawn front faces only and pushed 2.5 cm back along the view ray, so it never shows through the dress.
  - Skin of the scan's own that the dress covers (a dress point within 7.5° and 1.2 cm of height stands 0.8 cm further out), at the tube's height, is cut out: 1050 triangles for Sophie (`r.underCut`).
  - It is built once and kept in the finished-skin cache (`r.underlay`). About 640 triangles added against 1050 removed, and no cost each frame (the GPU skins it).
  - The rest of the shins are the scan's own: a tube all the way down stood beside them as a leg too many.
- **Mending the legs' weights** (`inpaintLegs`, family.js `inpaint`, Sophie and Joan, once, after `ankleStrip`; after robust weight inpainting, Abdrashitov et al. 2023): from the ankles to a hand's width under the chains' top, each point's weights on the parts (fine bones folded back onto them) are compared with its neighbours'. A point whose weights change faster than `grad` per metre (15, Sophie 10) towards a neighbour, or whose main bone is the wrong one for where it is (a thigh well below the knee, a shin well above it, the other leg), isn't trusted, and nor are the points `grow` rings round it (1, Sophie 2). The rest stay as they are, and the untrusted ones are solved as the smooth blend of their neighbours (Gauss–Seidel, by 1/edge length), then spread back onto the fine bones. Points on the chains, feet, hands and arms, and those by the chains' top ring, are held. The slit stays a real cut: the chains' points aren't in it. Info: `r.inpaintInfo`.
  - With `inpaint`, a joint's ring of fine bones fades out between 9% and 13% of the height from the joint instead of stopping at 11% (`softPairs`): the hard stop left a step at the back of Sophie's knees.
  - **`inpaint.iso`** (Sophie, 2): the line between dress and leg is smoothed over the skin that many times and cut straight through the triangles where it is half and half, each new point made twice (on the chains and with the leg). By whole triangles it zigzagged, and walking pulled every zig into a tooth.
  - With `iso`, the "sheet between the legs stays as it is" rule in the colour relabel stops at the knees: a tight dress is that narrow there, and its own front by the middle had stayed with a shin and swung out behind the leg as a black flame.
  - **`inpaint.web`** (Joan): her scan joins the hem's bottom edge to her shins with a web of skin-coloured triangles, which the skinning put on the chains: walking, the hem swung it out as shards round her ankles. Points on the chains whose colour (with their neighbours') is nearer the legs' own below the hem than the dress's, below the second-lowest ring and reaching the hem's bottom edge or the leg's skin through each other, go with the legs (204 for Joan). Leaving their triangles out instead tore the hem's edge into holes with scraps in them. Joan's picture is read for this (`r._webTex`), not kept.
  - Tried and taken out: snapping the knee to a clean two-bone blend over ±6 cm (no change), and leaving out the dark sheet below Sophie's knees (it opened holes in the dress's front).
  - Numbers (CPU-skinned edge stretch, p98 / edges over 2.5× / worst): Sophie sitting 1.73 / 84 / 14.7 to 1.68 / 40 / 5.0, in the Tewkes armchair 1.74 / 81 / 14.7 to 1.71 / 37 / 5.0, lying after a fling worst 19.2 to 5.3; walking and running about the same. Joan and Lisa unchanged or a little better (Joan sitting 34 to 27 edges over 2.5×).
- **Turning it off:** `?hem=0` turns it off to compare.
- **Cost:** about 0.03 ms a frame per skirt. All 8 people, all drawn, warmed up: 0.34 ms (0.18 ms without the hems).

## Stage 3: a skirt rebuilt as cloth (`js/skirt.js`, built)

Sophie (family.js `cloth: {}`) wears a tight black floor-length dress with a slit up her left thigh. Re-weighting the scan never stopped brown flaps swinging round her right thigh and strips at the back hem: the scanner saw almost nothing of her legs under it. So from just under the hips down, the scan's dress and the legs under it are cut away and modelled again: a skirt mesh that moves as cloth, and two legs under it. The hem's chains (Stage 2) aren't made for her (`r.hemRing` is dropped; its bones were the last ones, so no other bone's number changes).

- **Built once** (`buildCloth`, called from `refineSkin` after `inpaintLegs`, kept in the finished-skin cache as `r.cloth`). It reads the dress off the scan by laying the scan's triangles out round the dress's middle (angle round it × height, 720 × about 470 cells of 1.5 mm), keeping the outermost surface in each cell, and whether it's the dress (dark, outermost within 4 mm):
  - **The hem:** each angle's dress followed down from just under the hips until a gap of over 1.2 cm; angles that stop well above the lowest hems (the slit's slanting edge) take their neighbours'.
  - **The slit:** the biggest stretch with no dress between the hips and the hem: where it starts (Sophie: 0.68 m) and how wide it is at each height, made to widen steadily downwards.
  - **The dress's thickness** at every angle and height, filled in from the nearest dress where there's none and smoothed. Where something of her came through it (the scanner caught a bit of her right calf through the back), round that, so the cloth covers it.
- **The cut** (`yCut`, 3 cm under the hip joint): every dark triangle below it goes, and the skin below it too except below the hem (ankles and feet are the scan's own). About 15,200 triangles of 54,100. Points left on the chains' bones by the cut take the weights of the nearest point above it that isn't.
- **The skirt:** 24 columns round × 15 rows down, each point on the dress's outside (1–2.5 mm out). The top rows are closed rings down to the slit's top; below it each row runs round from one side of the slit to the other, and down to the hem at that angle. Its top row sits 1 cm over the cut, on the scan's own dress, so the join can't open.
  - Its weights (where its points are carried to: what it hangs towards) are the hips' at the top (blended into the scan's own just under the cut), the legs' lower down (95% by 12 cm under the cut), each point to the leg on its side, the thigh above the knee and the shin below. The front by the slit goes with the other leg, so a step through the slit opens it instead of dragging the dress with the leg.
  - Its picture is read off the scan's own dress (only triangles all dark and colours under 0.2 luminance, so no skin comes in), 512 × 512, with the scan's surface detail as a normal map in the skirt's own directions (its slant limited, so the curled edge of the scan's slit doesn't show as a fold). Gaps are filled from round them (pull–push).
  - Drawn double-sided with the scan's own material settings. It's a SkinnedMesh with every point on the hips' bone, its positions written each frame, so it's lit, shadowed and culled like the rest of her.
- **The legs:** a tube round each leg from just over the cut to 1.4 cm under the lowest hem, 32 round and a ring every 1.5 cm (45 rings), skinned to the thigh and shin through the fine bones (blended ±6 cm round the knee, and into the scan's own weights over the top 17 cm: `cloth.legBlend`, 0.18 of the height). Over 6 cm the top of the tube stretched 1.7 times when she sat; this was the sitting stretch, not the knee.
  - Each ring's middle is a circle fitted to that leg's own skin at that height, accepted only inside the dress; else the other leg's mirrored, else the rings above and below; smoothed, and kept well inside the dress (not where the slit shows the leg). Sophie's scan stands with her legs slanting back up to 20 cm from the bones' lines, so a tube on the bones' lines came out through the front of the dress.
  - Its thickness round each ring is the scan's outermost skin there, smoothed, within 85–125% of the ring's circle. Where it's out of sight under the skirt it's 12% slimmer (25% near the hips), so a corner of the cloth can never catch it.
  - It is kept inside the skirt as it's actually made (a ray from the ring's middle against its triangles, 6 mm short). Where a leg would still come through the skirt standing, the skirt is let out (up to 4 cm).
  - Its picture is the scan's own skin round each leg, both side by side in a 512 × 512 picture, the right leg's angles mirrored so the two line up; where one wasn't seen, the other's.
- **Each frame** (`clothStep`, from `Rig.update`, only for someone drawn in the last 0.6 s):
  - Where each point is carried to (its target) comes from its bones, and each leg's ring middles from that ring's weights, giving each leg a chain of capsules (one every 3 cm or so, each as thick as the rings it spans).
  - The top rows are pinned to their targets. The rest keep their inertia (drag), are pulled to their targets (firmer up high), never move faster than 1.2 m/s against them, keep their length from the point above (between 85% of standing and 103% of standing or of what the legs stretch it to), and neighbours round a row never spread more than 1.3 times as far as standing or as the legs stretch them. None goes further than 7% of the height from its target, less near a leg.
  - Neighbours round a row may spread 1.3 times as far as standing, or as their targets do but never past 1.5 times standing: next to the slit the two legs pulled neighbouring points apart and the hem went to points as she strode.
  - **Bending:** each point's offset from its target is eased towards its neighbours' (a quarter high up, three quarters at the hem), so the hem swings as one edge instead of going ragged. No row passes the one above it (each point stays at least 45% of the way down past it, along where their targets lie), and neighbours round a row stay at least half as far apart as standing.
  - Last of all each point is pushed off the legs' capsules (a centimetre clear, but never nearer than where it hangs standing), on the side it belongs: its target's, where that's clear of the leg; else the side it was on last frame against where the leg was last frame (only inside a capsule's length, where a side means something). So a fast leg (a fling, a kick) can't go through and come out the other side with the cloth wrapped the wrong way. The slit's two edge columns don't get pushed round the leg the slit shows: a strip of the edge wrapped round the thigh.
  - Then each face's middle is pushed off them too (to the leg's own thickness, no margin), its free corners moved together: the points were clear but a calf came through the middle of a face as she walked (the hole in the skirt), and the thighs came through on the sofa. Only faces with a corner within 2 cm of a leg this frame are tried, and each point and face tries only the capsules round its nearest one (±3).
  - Tried and taken out: sliding the slit's edges sideways off their leg, or tucking them inside it (folds and a flap sticking out); pushing every edge's middle off too (worse sitting); a smaller margin (more legs through); a longer weight ramp from hips to legs (more stretch sitting).
  - A jump of more than 0.4 m snaps it to its targets (pushed off the legs). Only points near enough a leg to touch it test the capsules, and how near each target comes to a leg is re-measured every third frame in turn.
- **Cost:** about 0.17 ms a frame for Sophie's skirt (0.13–0.15 for 2.48.35's, measured the same way the same day). All 8 people on this test machine 0.46–0.59 ms that day (2.48.35: 0.42–0.55; it measured 0.35–0.45 on a quieter day).
- **Turning it off:** `?hem=0` leaves the scan's dress as it is (no chains, no cloth), to compare.
- **Debugging:** set `r._clothDbg = {}` before skinning to get the dress's layout, the hem, the slit and the legs' rings back.

### Not built yet

- **Sophie's skirt:**
  - **Sitting:** 44 edges over 2.5× (the scan's dress had 40, p98 now lower): the back of the skirt over her bottom (its targets stretch there) and round the knees. A sat-down pose for the cloth (lying along the lap) would help, as the chains' `w2` did.
  - **Lying after a fling:** legs come through less than half as often as in 2.48.35 but still do in some poses, and the cloth stretches more there.
  - **The slit's edge strip at a bent knee:** it isn't pushed off the leg the slit shows (it would wrap round it), so at a sharply bent knee a sliver of it can show on the skin.

- **Coat tails, cardigan hems and sleeve cuffs:** not attempted. In these scans the cloth is one surface with the body or the sleeve. A chain would first need the cloth cut free and the body under it filled in, as was done for Charli's arms (`armSeparate`).
- **Hair:** not attempted. Charli's long hair lies against the back of her dress and is joined to it in the scan. Freeing it needs the hair cut away and the back under it rebuilt, because the scan never saw that part.
- After refineSkin, `naturalShoulders` (js/shoulders.js) gives the skin round each shoulder its own weights on the chest, clavicle, shoulder1..3 and uArmRoll, a slightly different resting place, and light to match, from a grid worked out by tools/shoulders.py. So `geo.attributes.position` there is no longer exactly the scan's. Hair and anything else that goes with the head is left alone.
