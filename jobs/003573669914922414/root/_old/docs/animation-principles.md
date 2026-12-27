# The twelve principles of animation, and how the family moves

This is the reference for how the family in *Christmas Day at Nan's* move. It covers what the twelve principles of
animation are, where they came from, and how they apply to realistic 3D characters in a real-time game that runs on a
Quest, a phone and a PC. For each principle it then says what the game did before and what it does now. Part 3 has the
measurements, taken before and after on the same scripted moments.

The family are real people, so the rule throughout is *subtle and true to them*. Nobody's limbs stretch, nobody bounces
like a cartoon, and the personality shows in timing (Nan brisk, Jimmy loose and loping, Michael careful), not in
caricature.

Code that does this:

| File | What it holds |
|---|---|
| `js/motion.js` | The live layer laid over every pose each frame: follow-through and overlap springs, set-off / sit / stand anticipation, breathing, blinks, squash and stretch on the bones, each person's tempo (`TEMPO`), the spring-eased pose (`springPose`), the adapter for the fine rig (`rigAdapter`), and the face and shoulders on the fine rig (`Motion.face`: jaw, smile, breath, collarbone shrug). |
| `js/character.js` | Eased turns (`turnSmooth`), the head on springs that leads turns and dips through them, the spring-driven walk speed, staging (facing you when talking, cheating out of a group), the flinch on a spring, contrapposto and asymmetry in the idle, the eased throw. |
| `js/gait.js` | The walk, jog and sprint (already built on real gait data: see its header), plus a little more contrapposto at rest. |
| `js/squad.js` | Hands sitting and standing to the live layer, and swaps the old one-sided ease for the spring one. |
| `js/xmas/habits.js` | The ease every habit uses (`smA`: wind-up, S-curve, overshoot) and the reaction sizes. |
| `js/xmas/life.js` | The stand-up's wait while the trunk leans, and eye contact that breaks off instead of staring. |
| `js/player.js` | The flat-view hand's arcs and follow-through on a pick-up and a throw. Tracked VR hands are never touched. |

---

## Part 1: where the principles come from

The twelve principles were set down by **Ollie Johnston and Frank Thomas**, two of Disney's "Nine Old Men", in
*The Illusion of Life: Disney Animation* (Abbeville Press, 1981), chapter 3. They had been worked out at the studio
through the 1930s, as Disney moved from rubber-hose cartoons to characters that seemed to have weight, thought and
feeling (*Snow White*, 1937). The book's aim was to make drawn characters seem to obey physics and to read as thinking
beings.

The twelve, in the book's order:

1. Squash and stretch
2. Anticipation
3. Staging
4. Straight ahead action and pose to pose
5. Follow through and overlapping action
6. Slow in and slow out
7. Arcs
8. Secondary action
9. Timing
10. Exaggeration
11. Solid drawing
12. Appeal

**John Lasseter** carried them into 3D in *Principles of Traditional Animation Applied to 3D Computer Animation*
(SIGGRAPH '87, *Computer Graphics* 21(4), pp. 35-44). His point was that the meaning of each principle stays the same
in 3D, but how it's applied changes with the medium. Squash and stretch still keeps volume constant, but it becomes a
deformation of a model rather than a redrawing. Pose to pose becomes keyframes with interpolation, and "slow in and
slow out" becomes the shape of the interpolation curve.

**Games add a third medium.** A game character's motion is assembled at run time from clips, blends, inverse
kinematics, physics and code, in answer to input it can't predict. Jonathan Cooper (*Game Anim: Video Game Animation
Explained*, CRC Press, 2019) and others point out the central tension. Anticipation, follow-through and long eases make
motion read well, but they delay response. Designers ask for as little anticipation as possible on the player's own
actions, and animators push for as many frames as they can get. The usual resolution is:

- **The player's own character responds first and looks good second.** Anticipation is cut to a frame or two, or
  moved into things that don't delay the result, such as camera, hands and sound. Follow-through is kept, because it
  happens after the input has already taken effect, and it can be cancelled by the next input.
- **Characters the player watches or reacts to get the full treatment.** On an enemy, Cooper calls longer
  anticipation *telegraphing*, and it helps the design because it tells the player what's coming.
- **Crossfades must not swallow the anticipation.** A long blend into a move hides its wind-up. This is a common
  mistake in Game Developer's "Common mistakes in game animation".

The family are all non-player characters the player watches, so they can have real anticipation and follow-through.
The player's own body gets them only on the flat-screen hand, where they cost no responsiveness, and never on a tracked
VR hand.

### How the principles are built in real-time 3D

| Technique | What it is | Principles it serves |
|---|---|---|
| **Key poses plus interpolation** (pose to pose) | Hand-made poses with eased blends between them. | Staging, solid posing, slow in and out, appeal |
| **Procedural layers** (D. Rosen, *An Indie Approach to Procedural Animation*, GDC 2014, *Overgrowth*) | A few key poses, with stride driven by real ground speed, and springs for weight and lag. | Timing, follow-through, secondary action, arcs |
| **Inverse kinematics** | Feet planted where they land, and hands reaching to a target. | Solid posing (no foot slide), arcs (swing curves) |
| **Springs / damped oscillators** (Daniel Holden, "Spring-It-On" and "Fitting Code Driven Displacement"; Ryan Juckett, "Damped Springs"; Unreal's `CriticallyDampedSmoothing`) | A critically damped spring gives an S-curve with no overshoot. An under-damped one overshoots and settles. Springs chained joint to joint give "successive breaking of joints". | Slow in and out, follow-through, overlap, secondary action |
| **Motion matching** (S. Clavet, *Motion Matching and The Road to Next-Gen Animation*, GDC 2016, *For Honor*) | Each frame, it searches a large motion-capture library for the frame that best matches where the character is and where it's going. | Timing and anticipation come from the real capture, and responsiveness from the search |
| **Physics / ragdoll and active ragdoll** | Simulation instead of keys: "straight ahead" done by a computer. | Follow-through, overlapping action, exaggeration in reactions |

### What changes for realistic people (not cartoons)

- **Squash and stretch never stretches a limb.** On a real body it shows up as soft tissue: flesh compressing on
  contact, the ribcage widening on a breath, a hunch of the shoulders in a flinch, a little rebound after landing.
  The volume always stays the same: Lasseter's rule, and the basis of corrective-shape and jiggle-bone rigging (for
  example Autodesk's *Realtime Creature Rigging: Squash & Stretch*). Sizes are a few percent at most.
- **Exaggeration is a few degrees, not a few feet.** The pose is pushed a little past what a camera would record,
  so that it reads at a distance or on a small screen, and stops before it reads as a cartoon.
- **Timing comes from biomechanics.** Gait cadence, how long a wind-up takes before a step (anticipatory postural
  adjustments), the phases of getting up from a chair, breathing and blink rates: these are measured, and the numbers
  are below.
- **The uncanny valley punishes stillness and symmetry.** A realistic face and body that hold dead still, or move
  both arms as mirror images, look wrong faster than a cartoon does. Johnston and Thomas warned against "twins".

---

## Part 2: the principles one by one

Each section covers what the principle is, why it matters, how it applies to realistic 3D game characters, common
mistakes, and how this game applies it.

### 1. Squash and stretch

**What it is.** Changing an object's shape as it moves, to show what it's made of and how much it weighs. A soft ball
flattens when it lands and stretches when it falls fast. A bowling ball barely changes. Thomas and Johnston called it the
most important discovery. The one rule is that **volume stays constant**: what gets shorter gets wider. Lasseter says the
same for 3D.

**Why it matters.** Without it, contact and force have no visible effect. Things look rigid and weightless, "like the
body is moving as one solid piece", which is a common player complaint.

**Applied to realistic 3D characters.** Never by scaling a limb's length. It's done in four ways:

- **soft-tissue compression on contact:** hips and thighs flatten slightly on a seat, and a heel strike sends a small
  pulse up a heavy body;
- **breathing:** the ribcage expands front to back and side to side, by about 1-2 cm of chest travel at rest
  (a common figure in game-idle guides);
- **muscle bulge and flatten,** such as a biceps in a curl (corrective shapes);
- **jiggle:** belly, cheeks and hair as damped springs (the game already has `r.jiggle` for heavy bodies in `gait.js`).

Each is a few percent, with a spring so it rebounds slightly and settles.

**Common mistakes.** Stretching limbs on human characters, which reads as rubber. Squash that changes volume, so the
body inflates. Squash with no settle, so it pops back. Too much of it on realistic faces.

**This game, before.** None on the family. The only squash anywhere was the heavy-body belly morph (`gait.js` thud to
`r.jiggle`), which doesn't apply to the family.

**This game, now** (`motion.js` `skin()`, applied to the bones just after the ragdoll places them, so nothing else is
disturbed). All of it is volume-preserving: sx · sy · sz = 1, checked in the tests.

- **Sitting down:** a spring is kicked as the hips land. The hips go up to about 1.5-3% shorter and correspondingly
  wider, and the chest takes 60% of that. It rebounds slightly (ζ = 0.32) and settles within about 0.4 s.
- **Standing up:** a small stretch as they straighten.
- **Breathing:** the ribcage widens about 1.2% front to back and 0.6% side to side, with its height adjusted to keep the
  volume. On the fine rig the breath goes to its breath bone instead (`rig.params.breath`).
- **A flinch, a startle, ducking back:** the shoulders hunch, by about 1.5-2% squash on the chest.
- **Never a limb.** The scale is only ever on the pelvis and chest bones.
- **With the fine rig** (`js/rig.js`, 5 spine bones between the hips and chest), the squash is put on the hips and chest
  *just before* the rig works its spine, hip and breath bones out from them (`Motion.hookRig` runs inside
  `ragdoll.sync`), so the spine rings blend the squash smoothly from hips to chest instead of the chest alone scaling
  against unscaled neighbours. The breath then goes to the rig's own breath bone (`rig.params.breath`), driven by this
  layer's breathing (each person's rate and 40/60 shape) instead of the rig's plain sine.

### 2. Anticipation

**What it is.** A movement in the opposite direction before the main action: a crouch before a jump, a wind-up before
a throw, an intake of breath before speaking. It prepares the audience for what's coming and shows where the force comes
from.

**Why it matters.** An action with no wind-up seems to come from nowhere and reads as weightless or mechanical. It also
directs attention: the viewer looks where the anticipation points.

**Applied to realistic people.** Real bodies anticipate all the time, because physics makes them:

- **Setting off walking** (gait initiation) starts with an *anticipatory postural adjustment* (APA). The centre of
  pressure moves back and toward the swinging foot, which throws the body's mass forward and over the standing leg
  before the first heel lifts. Measured at **~375-430 ms** with a ~5 cm backward shift of the centre of pressure in
  healthy adults (PLoS ONE 2013, table: PMC3559329). A review gives **~500 ms at natural speed and ~300 ms when fast**
  (PMC8543010). The whole start, from the first shift to steady walking, takes about one second.
- **Sit-to-stand** has a *flexion-momentum* phase. The trunk pitches forward over the feet *before* the hips leave the
  seat (seat-off), then momentum carries the body up (Schenkman et al. 1990, *Whole-body movements during rising to
  standing from sitting*). A model split of the movement is flexion 0-33%, momentum transfer 34-66%, extension 67-100%,
  of about 3 s in a slow clinical test (Frontiers in Human Neuroscience 2021).
- **Sitting down** is led by a hip hinge, with the trunk forward as the hips go back and down, and a glance at the seat.
- **Turning:** the eyes move first, then the head, then the upper body, then the feet. This sequence is consistent
  across studies (UCLan/LJMU work on whole-body turns; Solomon et al. on en-bloc turning). The head leads the trunk.
- **Reaching and throwing:** a small counter-movement or wind-up (a throw's cock-back), and the shoulder settles before
  the hand goes.
- **Speaking:** a breath in just before the first word.

**In games.** The responsiveness trade-off is covered in Part 1. For non-player characters, longer is fine and helps,
because it telegraphs. Never blend so slowly that the wind-up is hidden.

**Common mistakes.** Anticipation on the player's own input that delays the result. Anticipation so long it reads as
hesitation. Equal anticipation on everyone, so it looks robotic. A blend that hides the wind-up.

**This game, before.** Throws had a 0.9 s wind-up (`windupPose`). Everything else just started: walking began at once
from a constant acceleration, a turn started at full speed, and getting up raised the hips straight away.

**This game, now.**

- **Setting off** (`motion.js` `startSetOff`, from `Character.goTo`). The feet stay planted for each person's own
  wind-up: Nan 0.16 s, Karen 0.20 s, Charli and Sophie 0.22 s, Tommy 0.22 s, Paul and Lisa 0.24 s, Jimmy 0.32 s,
  Michael 0.44 s, each varied ±15%. The weight goes about 2.8 cm across onto the foot that stays down (the one away from
  the turn) and the body sinks about 1.4 cm. The trunk rocks back about 2.6°, then tips forward into the first step. The
  legs are re-solved under the moved hips, so the knees soften and nothing slides. Measured: 2.5 cm of weight shift and
  1.2 cm of sink before moving, against zero before.
- **Getting up** (`life.js` `standUp` waits 0.26 s; `squad.js` holds the hips on the seat; `motion.js` leans the trunk).
  The trunk tips forward up to ~25-30° first, and the hips rise after. Measured on Nan: trunk 8° forward at 67 ms, hips
  3 cm up at 367 ms. Before, it was hips at 33 ms and trunk at 400 ms: the wrong way round.
- **Sitting down:** a hip hinge of up to ~18° (measured 10-12° after smoothing) with the eyes going to the seat, then
  upright and a squash on landing.
- **Turning:** the head leads the body by 60% of the turn still to go plus 0.12 s of the turn rate. Measured: the head
  is 24-28° ahead of the body a quarter of the way into a 140° turn, against about 0° before. The body sets off at
  5-10% of its peak turning speed in the first frame (before: 100%).
- **Reaching** (every habit: a sip, a chocolate, a wave, a selfie): `smA` starts with a counter-movement of ~12% of the
  way, the other way, in the first fifth of the move.
- **Throwing:** the wind-up is now eased in and out (it was linear).
- **Speaking:** a breath in just before a line, if they're past the middle of breathing out.
- **The shoulders** (fine rig): a flinch, a startle or a duck kicks a spring on the collarbones (`rig.pose.clavicleL/R`),
  so the shoulders hunch up before the body recoils and settle after it.
- **The player's flat-view hand:** the throw's 0.1 s wind-up is eased. It's kept short because it's the player's own
  action.

### 3. Staging

**What it is.** Presenting an idea so it's unmistakable: where the character stands, which way they face, and a clear
silhouette, so that one thing at a time reads. It comes from theatre and film.

**Why it matters.** In a busy scene the viewer must know who's talking and what they're doing.

**In games and VR.** The player controls the camera, so staging becomes how characters arrange themselves for a viewer
who could be anywhere. The rules:

- **Face who you're talking to.** In a group, "cheat out": turn partly toward the audience so faces read. This is
  standard stage blocking.
- **Clear silhouettes:** gestures held out from the body, not hidden in front of the torso.
- **In VR, eye contact is powerful and needs restraint.** People keep more distance from a virtual person who holds eye
  contact (*Virtual Reality* 2024, s10055-024-00982-5). Equilibrium theory says closeness is balanced by looking away,
  and VR proxemics follow real-world patterns but at larger distances (arXiv 2101.05300). Interactive gaze increases
  social presence, but a fixed stare from close up is uncomfortable.

**Common mistakes.** Everyone talking at once (the game limits it to two talkers near you). Characters talking with
their backs to the camera. Staring at the player non-stop.

**This game, before.** Within 3.5 m, people faced you. Chat groups faced each other's middle, and lookAt picked whoever
was talking.

**This game, now.**

- **Talking within 6 m:** they face you. Talking in a group, they turn 25% of the way toward you ("cheating out"), so
  the group stays a group and you see faces.
- **Eye contact that breaks off:** after 3.5-6 s of looking at you, they glance away (to the side and down) for a moment
  and come back.
- **The head leads turns** (section 2), so you see where they're going to look before they go there.
- **Silhouettes:** no twinning (section 11) means the two arms make different shapes.

### 4. Straight ahead action and pose to pose

**What it is.** Two ways of working. *Straight ahead* draws frame after frame from the start, which is spontaneous and
fluid and good for fire, water and chaos. *Pose to pose* plans the key poses first and fills in between, which is clear
and controlled and good for acting. Most animators mix them: pose to pose for the main body, straight ahead for
overlapping parts.

**In 3D and games.** Pose to pose becomes keyframes and blend trees. Straight ahead becomes **simulation**: physics,
springs and procedural layers that compute each frame from the last. Game characters combine both. A key-posed or
data-driven base gets a simulated layer for weight on top, which is Rosen's approach in *Overgrowth*.

**Common mistakes.** All pose to pose, which looks rigid and has no overlap. All simulation, which is mushy and has no
clear poses. Simulation that fights the keys: springs too loose, so poses never arrive.

**This game, before and now.** The game was already a mix:

- **Pose to pose:** the get-up key poses (`GETUP_KEYS`, sit, all fours, one knee, stand), every habit (a few key aims,
  eased), sitting, talking gestures.
- **Straight ahead:** the gait (one phase clock, planted feet, IK, swing curves), the ragdolls (Fling the Family), the
  dress spring, Michael's wobble spring.

What's new is a proper **straight-ahead layer over the poses** (`motion.js`). The poses still arrive: the springs are
stiff enough (chest ~1.6 Hz, critically damped eases at about the old rate) that a key pose is reached and held. The
simulation adds only what happens *between* and *after* poses.

### 5. Follow through and overlapping action

**What it is.** When a body stops, not everything stops at once.

- **Follow-through:** loose parts carry on past the stopping point, then come back (hair, a coat, an arm).
- **Overlapping action:** different parts move at different times. The part that leads starts first, and the others
  follow one after another. Thomas and Johnston's "the completion of an action is often more important than the action
  itself".
- **Drag:** the trailing parts lag behind the lead, the heavier ones more.
- **Successive breaking of joints** (Milt Kahl's term, taught by Brian Lemay and others): a movement passes down a chain
  one joint after another, joint 1, then 2, then 3, like seaweed or a whip.

**Why it matters.** It gives weight and looseness. Without it, a character stops "like a robot".

**For realistic people.** When you stop walking, the hips stop first, the upper body tips forward slightly and comes back,
and the arms swing on forward like pendulums for a cycle. In a turn, the head leads (it's anticipating), the shoulders
follow, and the arms trail and then swing past. Clothing and hair follow-through is cloth simulation. The amounts are
small: a few degrees of trunk, a few centimetres of hand.

**Timing.** If it's too slow, it's obvious and makes the main action look awkward. If it's too fast, it can't be seen. A
hanging arm swings like a pendulum with a period of about 1.2-1.5 s. A trunk's natural sway is faster.

**Common mistakes.** Every part moving together. Follow-through that never settles. Follow-through on a planted foot,
which slides. Big overlap on stiff parts.

**This game, before.**

- On stopping, the chest rocked forward once (`stopV`: a fixed damped sine of 0.075 rad).
- The arms and head stopped dead.
- The dress swung on a spring (`ragdoll.js` `swingDress`).
- Michael's lurch had a spring.

**This game, now** (`motion.js` `pose()`). A chain of damped springs driven by how the body *really* changes speed and
turns, measured from where it actually goes, so it works whatever moved it:

| Link | Natural frequency × person's tempo | Damping | Driven by |
|---|---|---|---|
| chest pitch | 10 rad/s (1.6 Hz) | 0.42 | forward acceleration (change of speed only: a steady walk's lean is the walk's) |
| chest yaw | 10 rad/s | 0.55 | leads the hips by 0.06 s of turn rate, and lags sudden turn accelerations |
| chest roll | 10 rad/s | 0.45 | sideways and centripetal acceleration (v·ω) |
| head pitch, roll | 8 rad/s | 0.5 | the chest's spring (successive breaking) |
| upper arms (each its own) | 5.6 rad/s (0.9 Hz) ± per side | 0.3 | forward and sideways acceleration, yaw acceleration |
| forearms | 7.5 rad/s | 0.35 | 1.3 × the upper arm's spring (the whip) |

- Arms are left alone while sitting, hugging, carrying Teddy, or on Michael's stick hand.
- The springs are implicit (backward Euler), so they're stable at any frame time, including the half-rate updates
  off-screen.
- Measured on Nan stopping: the chest carries on 4.3° past the stop and peaks 67 ms after it, then the head peaks at
  433 ms (the overlap), and the hand swings on 5.7 cm forward. Before: 0.2°, no distinct peaks, 0.1 cm.
- On the fine rig (`js/rig.js`), the chest's springs bend the whole back: the rig spreads the chest's turn over five
  spine bones and the head's over three neck bones, so the follow-through rolls up the spine rather than hinging at
  the waist. Its second stage (skirt hems, coat tails, cuffs, hair on spring chains) will add more follow-through on
  top, driven by the same body motion.

### 6. Slow in and slow out (ease in, ease out)

**What it is.** Movement speeds up out of a pose and slows down into the next. More drawings near the poses, fewer in
between. In 3D it's the shape of the interpolation curve: spline tangents, ease curves.

**Why it matters.** Real masses can't change speed instantly. Constant-speed (linear) motion looks mechanical, and so
does motion that starts at full speed.

**For realistic people.** Human point-to-point movements follow a **bell-shaped speed profile** (Flash and Hogan 1985,
the *minimum-jerk* model: the hand path minimises the integral of squared jerk; Todorov 1998). The position curve is
the quintic 10t³ − 15t⁴ + 6t⁵, which the gait already uses for the swinging foot (`minJerk`). A critically damped spring
gives the same leave-gently, arrive-gently shape from any starting state, and can be interrupted, which is why games use
it (Holden; Juckett; Unreal's `CriticallyDampedSmoothing`). A single first-order lag (`x += (target − x) · k`) is
*only* an ease-out: it jumps off at full speed, then slows.

**Numbers.** A spring's half-life sets how quick it is. Two critically damped springs in a row give an S-curve that
leaves with zero speed *and* zero acceleration (Unreal's `CriticalDoubleSpringDamper`).

**Common mistakes.** Linear blends. First-order "smoothing" that's all ease-out. Eases so long the character feels
sluggish. Easing the player's own input so it feels laggy.

**This game, before.** Most transitions were first-order lags: idle pose smoothing (`seating.js smoothPose`), turning
on the spot (`turnTo`), the head's yaw and pitch. Walk speed rose at a constant 1.9 m/s². Habits and fidgets eased in on
straight ramps.

**This game, now.**

- **Every joint while stood or sat** goes through a critically damped quaternion spring (`motion.js springPose`), with
  ω = 2.1 × the old rate, so it arrives in about the same time but sets off gently. Legs on planted feet are left to the
  gait as before.
- **Turning on the spot** (`Character.turnSmooth`) uses two critically damped springs in a row, a true S-curve, capped
  at ~3.5 rad/s. Walking keeps the immediate `turnTo`, because steering needs an answer this frame.
- **The head's yaw and pitch** are on critically damped springs.
- **Walk speed** is on a critically damped spring: the push-off builds up to a peak of about 1.8-2.3 m/s², and
  slowing down is a little quicker.
- **Habit eases** are an S-curve with wind-up and settle (`smA`). Fidgets and the weight shift between legs use
  smoothstep.
- The flinch is on a spring. The throw is eased.

### 7. Arcs

**What it is.** Natural movement follows curved paths, because limbs rotate around joints. A head turning dips slightly
through the middle. A thrown arm goes over the top.

**Why it matters.** Straight-line movement between poses reads as mechanical. Interpolation in the wrong space (linear
positions) cuts corners.

**For realistic people and games.** Rotational joint chains move on arcs by construction. Problems come from position
blending and IK targets that move in straight lines. Minimum-jerk reaches are close to straight but slightly curved
(Flash and Hogan; later work on curvature). Hand-placed reaches should bow a little. Feet in a walk follow the hip and
knee swing curves: up, through, and down to heel strike.

**Common mistakes.** Lerping positions. Flat head turns. IK targets on straight lines. Feet that glide in a straight
line to the next foothold.

**This game, before.**

- The feet already swung on real hip and knee curves (`gait.js` `swingFK`), so they move on arcs.
- The family's arms are rotations (quaternion slerps around the shoulder and elbow), so the hands already move on arcs.
  Measured: a sip's hand path bows ~38-40% of its length.
- Head turns were flat.
- The flat-view hand came back from a pick-up on a straight line, and its throw went on a straight diagonal.

**This game, now.**

- **The head dips through a turn,** in proportion to how fast it's turning (up to 4°). Measured: ~3° at the middle of
  Nan's turn, against 0 before.
- **The flat-view hand** comes back from a pick-up on a curve (lifting 3 cm through the middle). A throw goes over the
  top (up, then forward and down) instead of a straight diagonal.
- Overlap also makes paths curve: the hand trails, then swings through.

### 8. Secondary action

**What it is.** Smaller actions that support the main one: the walk is primary, and whistling, swinging a bag or tugging
a collar are secondary. They add life and character, but must not upstage the main action.

**For realistic people:**

- **Breathing:** 12-20 breaths a minute at rest in adults (NCBI, *Physiology, Respiratory Rate*); idle guides give
  15-20 relaxed and 20-25 alert. Breathing in is active and breathing out passive and longer. Typical inspiratory time
  is ~1.8 s at ~13.5 breaths/min, so in is about 40% and out about 60%. Chest travel is about 1-2 cm. The shoulders
  trail the chest (AnimSchool).
- **Blinks:** 10-20 a minute, about 100-400 ms each, closing faster than opening (optoelectronic study, PubMed
  18565090). Fewer when concentrating, and often set off by big gaze shifts.
- **Fidgets and weight shifts:** every few seconds, a shift of weight, a look round, a hand adjusting something.
- **Micro-saccades of gaze,** so the head is never dead still.

**Common mistakes.** Secondary actions that are louder than the main one. Perfectly periodic breathing that's
synchronised across a crowd. Fidgets that pop.

**This game, before.**

- A sine "breath" on the chest (0.016 rad, ~15/min, symmetric in and out, everyone at a different phase).
- Fidgets (look, scratch, check the watch, stretch...) and habits (cuppa, selfie, chocolate...).
- Head saccades.
- No blinks.

**This game, now.**

- **Breathing** (`motion.js`):
  - Each person's own rate (Nan 17, Michael 14, Jimmy 12, others 13-15 a minute, each ±6%) and phase.
  - A 40/60 in/out waveform. The chest lifts 0.7° and the ribcage widens 1.2% on the way in (squash, volume kept),
    and the head compensates to keep the gaze level.
  - Faster and deeper after walking. Exertion builds with speed and decays over ~25 s: up to +55% rate and +80% depth.
  - A breath is taken before speaking.
  - Measured: a period of 3.5 s for Nan, a 1.2% ribcage swing, and a volume drift of 0.
- **Blinks** are scheduled at 2-6.5 s intervals (about 9-30 a minute), closing in 75 ms, held 35 ms, opening in 150 ms,
  with extra blinks on fast head turns. **Flagged:** the scans have no eyelid geometry, so blinks are only applied when
  the rig provides eyelids (`rigAdapter`: `r.rig.lids`). Today they're computed but not visible.
- Fidgets now ease in and out on smoothstep, and every habit has a wind-up and a settle.
- **On the fine rig** (`Motion.face`, used whenever `r.rig` exists):
  - **Talking:** the jaw moves in syllables (~4.4 a second, in phrases with short pauses) while a line is on, with a
    light smile.
  - **Chewing:** Nan chews (~1.6 bites a second) after her chocolate and after anything she's fed in Feed Nan.
  - **Yawn, laugh, sip:** the jaw follows the habit (open at the peak of a yawn, bouncing with a laugh, at the rim for a
    sip).
  - **Smile:** a small resting warmth, more when talking, most in a laugh, a wave, a toast, a hug or just after Nan's
    fed. None while Nan's hangry or sighing.
  - **Shoulders:** they rise a touch after each breath in (the shoulders trail the chest), shake in a laugh, and drop in
    Nan's sigh.
  - **How far the jaw opens** (rig units: 0 shut, 1 about 17°; `JAW_MAX = 0.4`). The rig's jaw moves the chin and
    lower lip only, and looks natural up to about 0.5. Talking syllables open 0.15-0.3, with stressed ones wider and
    closing between. Chewing goes to 0.17, a laugh to 0.24, the peak of a yawn to 0.4, and being flung to 0.3. In
    2.48.0-2.48.1 it was held to 0.1, because the first jaw weights pulled the nose. Karen's jaw doesn't move (her face
    couldn't be measured). Paul's, Michael's and Jimmy's barely move.
  - **How far the shoulders shrug:** the collarbones turn about their inner end. 0.08 rad lifts the top of the shoulder
    about 1.1-1.7 cm, and 0.16 about 2.2-3.5 cm (measured on Nan, Lisa, Jimmy and Sophie). A flinch peaks at 0.08-0.125
    rad (about 1-2.5 cm), a laugh at about 0.05, and breathing at about 0.02 (2-3 mm). The most it ever goes is 0.16 up
    and 0.08 down. In 2.48.0-2.48.1 the shrug turned the wrong way, so it lowered the shoulders slightly.
- **Walking:** Richard Williams (*The Animator's Survival Kit*) gives a natural walk as **12 frames a step at 24 fps**
  (0.5 s a step, two steps a second, a "brisk, business-like walk"). Eight frames a step is a slow run or "cartoon"
  walk, 6 a run, and 4 a very fast run.
- **The walk-cycle poses:** each step goes contact (heel strikes, stride longest), *down* (weight drops onto the front
  leg, knees bend, lowest point), *passing* (legs pass, body rising), *up* (pushing off the back toe, highest point),
  then the next contact.
- **Measured gait** (used in `gait.js`):
  - Cadence ~100-120 steps a minute walking.
  - The centre of mass highest at mid-stance walking (inverted pendulum, ~2% of height) and lowest at mid-stance
    running.
  - Pelvis rotation ~4-5° and obliquity ~4-5° each way.
  - The thorax counter-rotating against the pelvis.
  - Arm swing ~20° each way, opposite to the legs.
  - Older adults walk with shorter steps, slightly higher cadence and longer double support (PubMed 26210370).
- **Pendulum scaling:** a limb's natural period scales with √(L/g), so a taller person's arms swing slower.

**For realistic people and games.** Timing comes from the data, and personality comes from the person's own variations
of it. In games, the frame rate is variable (72 or 90 Hz on a Quest, 60 on most phones), so timing has to be in seconds,
and springs need integrators that are stable at any dt.

**Common mistakes.** Everyone sharing one tempo. Timing in frames on a variable frame rate. Overly even timing (every
gesture lasting the same).

**This game, before.**

- The gait's cadence and duty came from real data, scaled by leg length.
- Nan had quicker steps (`quick`) and faster habits (`habitSpeed`).
- Jimmy had fewer, longer strides (`lanky`).
- Michael had a slower, steadier walk with a wobble and lurches.
- Each person's stride was ±7% (`cadenceMul`).

**This game, now.** On top of that, each person has a `TEMPO` (`motion.js`): spring frequencies (× their height's
pendulum factor √(1.68 / h)), wind-up length, overlap size, reaction size and breathing rate.

| | springs | wind-up | overlap | reactions | breaths/min | why |
|---|---|---|---|---|---|---|
| Nan (Joan) | 1.25× | 0.16 s | 0.85 | 1.2 | 17 | quick and bright: does everything brisk |
| Jimmy | 0.82× | 0.32 s | 1.4 | 0.95 | 12 | very tall, loose: long arms swing on after him |
| Michael | 0.9× | 0.44 s | 0.6 | 0.9 | 14 | careful set-off and steady arms (his own wobble and lurch are kept exactly as they were) |
| Paul | 1.05× | 0.24 s | 1.1 | 1.2 | 14 | animated |
| Karen | 1.12× | 0.20 s | 0.9 | 1.05 | 15 | brisk, tidy |
| Lisa | 1.0× | 0.24 s | 1.0 | 1.1 | 15 | |
| Charli, Sophie | 1.0-1.06× | 0.22 s | 1.0-1.05 | 1.15 | 14 | |
| Tommy | 1.0× | 0.22 s | 1.05 | 1.1 | 13 | |

### 10. Exaggeration

**What it is.** Pushing a pose or action beyond reality so it reads more clearly. It isn't distortion for its own sake:
Disney's direction was to make it "more convincing", and the degree follows the style.

**For realistic people and games.** Exaggerate *readability*, not anatomy. Reactions read better slightly bigger and
slightly quicker than captured, with a cleaner peak. VR and small phone screens both lose subtle motion, so key beats
(a flinch, a laugh) need a little extra. Never on Michael's injury-related walk, which stays as it is, and never mocking.

**Common mistakes.** Exaggerating everything, so nothing stands out. Exaggerating realistic faces into the uncanny.

**This game, now.**

- Flinches are on a spring that snaps away in ~0.12 s and overshoots back past upright by about 30% of the recoil before
  settling.
- Startles and ducks get a hunch (squash).
- Each is scaled by the person's `ex`: 0.9-1.2, so the livelier ones (Nan, Paul) react a little bigger.
- Laughs' shoulder shake is scaled the same way.
- Measured: Nan's recoil from a knock went from 2.0° (peaking at 533 ms) to 3.1° (peaking at 233 ms), with a 1.3°
  rebound past upright and a 1.5% hunch. Lisa's went from 1.9° to 4.7°.
- Everything else is untouched.

### 11. Solid drawing (solid posing in 3D)

**What it is.** In drawing: form, weight, volume and balance, a figure that exists in 3D space. Thomas and Johnston
warned specifically against **twins**, where both sides of the body do the same thing as mirror images. In 3D the
"drawing" is the pose:

- **Balance:** the centre of mass over the support. Standing on one leg, the hips shift over that foot.
- **Contrapposto:** weight on one leg. The pelvis tilts down on the free-leg side, the shoulders tilt the opposite way,
  and the spine makes an S-curve, with the ribcage closer to the pelvis on the compressed side (life-drawing references;
  Michelangelo's *David*).
- **Line of action and asymmetry:** no twinning. The arms differ in angle and timing.
- **Weight shown through contact:** feet planted, no sliding, knees taking load.

**Common mistakes.** T-pose-ish symmetric idles. Weight between the feet. Feet sliding. Both arms moving in lockstep.
Interpenetration.

**This game, before.**

- Feet planted with IK, never sliding (`gait.js`).
- The idle weight shifting from leg to leg every ~20 s, with the hips dropping 2.6° on the free side and the shoulders
  tilting 2° the other way.
- Idle arms swaying as exact mirror images.

**This game, now.**

- **Contrapposto is stronger:** the hips drop ~3.7°, sit over the standing foot by up to 3 cm, the shoulders tilt ~2.9°
  the other way, the chest turns slightly toward the free leg, and the head tilts back toward level. That's an S-curve.
  The swap between legs is smoothstep-eased, where it used to be a linear slide.
- **No twins:**
  - Each arm drifts on its own slow sway.
  - Each person carries the right hand (the one most people favour) a touch further forward, with that elbow a touch
    more bent, by their own amount.
  - Each arm's springs run a few percent apart (`armW`), so even a symmetric pose (an open-handed shrug, folding the arms)
    arrives at slightly different times on each side.
  - Measured: across six of the family, the L/R mirror difference standing about went from 4-17° to 11-22° (the
    average of the upper and lower arms). Paul and Karen, the most symmetrical before, went from about 4° to 16-20°.
- During the set-off wind-up the weight is visibly over the stance foot.

### 12. Appeal

**What it is.** The quality that makes a character pleasing and interesting to watch. For heroes it's charm, and for
villains it's being compelling. It isn't prettiness: it's clarity of design, personality, and something the viewer wants
to watch.

**For realistic people and games.**

- Appeal comes from specific, readable personality in motion, and from avoiding the uncanny: dead stillness, perfect
  symmetry, robotic timing, sliding feet.
- In VR especially, interactive behaviour (gaze, turning to face you) is what most raises a character's social presence
  (McDonnell et al., *TAP* 2019).

**Common mistakes.** Generic motion shared by everyone. Over-busy idles. Personalities shown only in dialogue.

**This game.**

- Appeal comes from all of the above, tuned to who each person really is:
  - Nan quick and brisk, with a bright little reaction.
  - Jimmy's long loose arms carrying on after he stops.
  - Michael careful to set off, with his own wobble left exactly as it was.
  - Paul animated.
- Every family member breathes in their own rhythm, never in step.
- Every face turns to you when they talk, without staring.
- On the fine rig, a warm resting smile that grows with a laugh, a wave or a toast (but not while Nan's hangry), and
  Nan's chocolate actually chewed.

---

## Part 3: audit and measurements

### What each principle had before and has now

| Principle | Before (2.47.0) | Missing | Now |
|---|---|---|---|
| Squash and stretch | none on the family | soft-tissue squash, breathing ribcage | hips and chest squash on sitting (volume kept) with a rebound; ribcage on each breath; hunch in a flinch or startle; never a limb |
| Anticipation | throw wind-up only | set-off, sit, stand, turn, reach, speech | all of these; per-person wind-up 0.16-0.44 s; trunk before hips on standing |
| Staging | face you within 3.5 m; groups face each other | facing you while talking further off; open groups; gaze manners | face you talking within 6 m; groups cheat out 25%; eye contact breaks off after 3.5-6 s |
| Straight ahead / pose to pose | poses plus gait, ragdolls, dress spring | a simulation layer over the posed upper body | `motion.js` springs over every pose |
| Follow-through and overlap | one fixed chest rock on stopping; dress spring | the head, arms and forearms; turns; successive breaking | the chest, head, upper arms and forearms chained on springs, from real accelerations |
| Slow in / slow out | first-order lags (ease-out only); linear ramps | real S-curves | critically damped springs on every joint, the head, the walk speed; a double spring on turns; smoothstep and `smA` eases |
| Arcs | feet and arms already on arcs | head dip; flat-view hand straight lines | head dips through turns; the flat hand's pick-up and throw on curves |
| Secondary action | sine breath, fidgets, habits, saccades | a real breath shape, exertion, breath before speech, blinks, a face | all of these; on the fine rig the jaw talks (0.15-0.3 open) and chews, the smile and the shoulders move; blinks wait for eyelids |
| Timing | gait data; Nan quick, Jimmy lanky, Michael's wobble | per-person tempo in everything else | `TEMPO`: springs, wind-ups, overlap, reactions, breathing |
| Exaggeration | none | readable reactions | flinch overshoot, hunch (and a 1-2.5 cm collarbone shrug on the fine rig), per-person size |
| Solid posing | IK feet; weak contrapposto; mirrored arms | S-curve, asymmetry | stronger contrapposto, head counter-tilt, per-person asymmetric arms, arms on different springs |
| Appeal | personality mostly in lines and habits | personality in motion | the above, per person |

### Measurements

All figures are from the motion-sheet runs: the same scripted moments, the same random seed, on 2.47.0 (before) and this version (after), stepped at 30 frames a second. Each cell is before → after.

#### Setting off (walking from standing)

| Measure | Nan | Jimmy | Michael | Lisa |
|---|---|---|---|---|
| wind-up before moving (s) | 0.133 → 0.333 | 0.133 → 0.533 | 0.133 → 0.633 | 0.133 → 0.5 |
| weight shift sideways before moving (cm) | 0.0 → 2.5 | 0.1 → 3.1 | 0.3 → 3.0 | 0.0 → 2.8 |
| sink before moving (cm) | 0.0 → 1.3 | 0.1 → 1.6 | 0.0 → 1.5 | -0.0 → 1.4 |

#### Stopping

| Measure | Nan | Jimmy | Michael | Lisa |
|---|---|---|---|---|
| chest carries on past the stop (deg) | 0.2 → 4.3 | 6.3 → 12.7 | 0.6 → 2.8 | 1.3 → 4.3 |
| rebound back past rest (deg) | 0.2 → -1.3 | -0.2 → -0.6 | -0.0 → -0.2 | -0.4 → -0.9 |
| chest peak after stop (ms) | 933 → 67 | 0 → 67 | 300 → 0 | 0 → 100 |
| head peak after stop (ms) | 800 → 433 | 0 → 0 | 633 → 400 | 900 → 333 |
| hand swings on forward (cm) | 0.1 → 5.7 | 52.5 → 8.1 | 0.7 → 7.2 | 0.2 → 32.2 |

#### Turning on the spot (about 140°)

| Measure | Nan | Jimmy | Michael | Lisa |
|---|---|---|---|---|
| body speed in first 1/30 s, % of peak (slow in) | 100 → 10 | 100 → 5 | 100 → 6 | 100 → 7 |
| head ahead of body at 25% of the turn (deg) | -0.4 → 28.3 | -1.4 → 26.1 | 1.4 → 23.9 | 0.0 → 24.9 |
| head dips mid-turn (deg) | 0.0 → 3.0 | 2.0 → 3.8 | 0.6 → 3.1 | 0.1 → 4.0 |
| peak body turn speed (deg/s) | 430 → 266 | 430 → 227 | 430 → 234 | 430 → 244 |

#### Sitting down

| Measure | Nan | Jimmy | Michael | Lisa |
|---|---|---|---|---|
| trunk hinges forward (deg) | 0.0 → 11.4 | 0.0 → 13.0 | 0.0 → 12.2 | 0.0 → 12.5 |
| hips squash (%) | 0 → 1.6 | 0 → 2.3 | 0 → 2.0 | 0 → 2.0 |
| volume kept (product) | 1 → 1.0 | 1 → 1.0 | 1 → 1.0 | 1 → 1.0 |

#### Getting up

| Measure | Nan | Jimmy | Michael | Lisa |
|---|---|---|---|---|
| trunk forward 8 deg at (ms) | 400 → 67 | 333 → 67 | 400 → 67 | 400 → 67 |
| hips up 3 cm at (ms) | 33 → 367 | 33 → 367 | 33 → 367 | 33 → 367 |
| peak trunk lean (deg) | 13.8 → 30.2 | 20.1 → 30.7 | 10.9 → 30.9 | 13.7 → 30.0 |

#### A reaction (a knock)

| Measure | Nan | Jimmy | Michael | Lisa |
|---|---|---|---|---|
| recoil (deg) | 2.0 → 3.1 | 2.1 → 3.9 | 2.5 → 1.8 | 1.9 → 4.7 |
| peak at (ms) | 533 → 233 | 600 → 533 | 567 → 600 | 567 → 500 |
| rebound past upright (deg) | 0 → 1.3 | 0 → 0.6 | 2.4 → 0 | 0 → 0.6 |
| chest hunch (%) | 0 → 1.5 | 0 → 3.0 | 0 → 1.8 | 0 → 2.2 |

#### A reach (a sip)

| Measure | Nan | Jimmy | Michael | Lisa |
|---|---|---|---|---|
| hand path bow (sagitta / chord, %) | 39.9 → 37.9 | 39.6 → 38.0 | 38.3 → 0.0 | 38.0 → 36.9 |
| counter-movement before the reach (cm) | -0.0 → 0.2 | -0.0 → 0.3 | -0.0 → -0.0 | -0.0 → 0.2 |
| reach (cm) | 91.9 → 91.7 | 105.8 → 107.1 | 103.4 → 0.3 | 93.6 → 93.1 |

#### Staging: talking with you 4.5 m away

| Measure | Nan | Jimmy | Michael | Lisa |
|---|---|---|---|---|
| body turned toward you (deg) | 0.0 → 86.4 | 0.0 → 86.3 | 0.0 → 85.9 | 0.0 → 86.4 |

#### Standing about (12 s)

| Measure | Nan | Jimmy | Michael | Lisa | Paul | Karen |
|---|---|---|---|---|---|---|
| ribcage widening front-back (%) | 0 → 1.31 | 0 → 1.2 | 0 → 1.2 | 0 → 1.2 | 0 → 1.2 | 0 → 1.2 |
| breath period (s) | — → 3.47 | — → 5.33 | — → 4.13 | — → 4.1 | — → 4.37 | — → 4.17 |
| volume drift (max |prod-1|) | 0 → 0.0 | 0 → 0.0 | 0 → 0.0 | 0 → 0.0 | 0 → 0.0 | 0 → 0.0 |
| L/R arm mirror difference (deg, 0 = twins) | 13.4 → 11.5 | 8.4 → 20.4 | 8.6 → 22.2 | 16.6 → 16.8 | 3.8 → 15.7 | 4.0 → 20.4 |
| shoulder tilt range (deg) | 4.0 → 5.8 | 4.0 → 5.8 | 12.0 → 9.9 | 4.0 → 2.9 | 4.0 → 5.8 | 4.0 → 5.8 |
| hip tilt range (deg) | 5.2 → 7.5 | 5.2 → 7.5 | 14.9 → 18.7 | 5.2 → 3.7 | 5.2 → 7.5 | 5.2 → 7.5 |
#### Reading these honestly

- **Setting off:** the wind-up is measured to the first 2 cm of travel, so it includes the gentle start of the first
  step as well as the planted wind-up itself (Nan 0.16 s, Michael 0.44 s). The totals sit in the measured range for
  real gait initiation (~0.3-0.5 s), with Michael's the longest, as intended.
- **Stopping:** where the stop lands mid-stride (Jimmy before, Lisa after) the "hand swings on" figure includes the
  last stride's own swing (52.5 cm and 32.2 cm). The other figures are the follow-through itself. On the sheet both stop
  cleanly, and Jimmy's chest figure includes his lean at the end of the stride.
- **Reaction:** Michael's recoil is a touch smaller than before (his reaction size is 0.9, and his own steadying is
  unchanged). The rebound he had before came from his existing wobble spring, which this layer leaves alone.
- **Reach:** the hand path already bowed ~38-40% before (rotations about the shoulder and elbow give arcs on their
  own), and still does. The counter-movement before a reach measures only 0.2-0.3 cm at the hand, because the joint
  springs smooth the short wind-up. It's subtle by design, but it's below what's visible. In the after run Michael had
  his stick in his hand (the random seed landed differently), and his sip keeps the stick, so his reach row is empty.
- **Standing about:** the mirror difference is time-averaged, and part of it is each scan's own asymmetry. Everyone
  is now at least as asymmetric as before, except Nan (13.4° → 11.5°), whose scan was already the least symmetrical.

#### Cost (the whole family of 8, one session, the layer switched on and off in alternating blocks)

| | layer off | layer on | difference |
|---|---|---|---|
| cast update per frame, test machine (2.47.0 skeleton) | 0.46-0.55 ms | 0.56-0.57 ms | +0.03 to +0.10 ms |
| cast update per frame, with the fine rig (`js/rig.js`, not yet released) | 0.99-1.04 ms | 1.12-1.17 ms | +0.08 to +0.18 ms |
| the layer's own code (`Motion.pose` and `skin`) | | 0.03-0.06 ms | |
| afterPose (the spring ease replacing the old smoothing) | 0.022 ms | 0.033-0.046 ms | +0.01 to +0.02 ms |

The Quest's CPU runs these about 3 times slower than the test machine, so the estimate is about 0.1-0.3 ms a frame for
the whole family, which is within the 0.3 ms budget. Nothing is allocated per frame. Off-screen people still update
at half rate (`main.js updateCast`), and the implicit springs take the longer step unchanged.

### Fingers and thumbs (2.48.8)

The re-cut hands (Nan, Lisa, Michael, Paul, Jimmy and Sophie's left) have a thumb and four fingers with their own
joints (`handPose.index/.mid/.ring/.pinky/.thumb`; see `docs/rig.md`). The principles applied to them:

- **Phones (flat grips).** On the flat of the hand the fingers used to stop at the phone's edge (0.42) and a long finger
  lay out flat past it. Now each finger goes on round the edge (up to 0.8) if it meets the phone there, and one that
  meets nothing relaxes a little past the edge (Paul's phone: 0.41 flat before, 0.47-0.62 now).

- **Follow-through and overlap (staggered curls).** In a grip (`habits.js gripArm`) each finger eases at its own rate:
  closing, the pinky leads and the index comes last (0.42, 0.36, 0.27 a frame); opening, the index lets go first and
  the pinky last. In the idle layer (`motion.js fingers`) the same order runs on springs (pinky 14/s to index 9/s
  closing, the reverse opening), so a hand never opens or shuts as one flat paddle.
- **Solid posing (the relaxed cascade).** A hand at rest curls a little more from index to pinky (+0.10, +0.14, +0.19,
  +0.25 of the free range), with the thumb resting partly across. Each hand of each person gets its own small offset
  (±0.05 per finger, from a hash), so left and right and one person and the next aren't twins.
- **Thumb opposition on grips.** The grip fit (`habits.js fitGen`) now closes the thumb on its own (a step then a
  bisection on the thumb's own vertices) until it touches the prop, and each finger goes on separately until it
  touches its own part of the prop. For mugs and the like the score prefers the fingers wrapping round over a pinch.
- **Staging (gestures read).** Pointing pushes the index straight (curl -0.4: the scans' fingers rest bent, so 0 isn't
  straight) and tucks the middle, ring and pinky in (0.68-0.74; Paul's coarser older scan crumples at the knuckles past
  ~0.6, so his stop at 0.55). The older scans (Karen, Charli, Tommy, Paul) used to have a point folded up by the face by
  the guard that keeps their arms from going overhead (`squad.js capArms`); a point is held about level, so it's let
  through now; a wave and a
  stretch open the hand flat with a staggered flutter; a clap keeps the hand flat; a scratch wiggles the fingertips;
  talking moves the fingers a touch.
- **Secondary action and appeal (Nan drums).** When Nan is standing about with nothing to do and gets impatient, her
  free hand comes up to rest on her tummy (on a spring, ~0.6 s) and she drums her fingers on it, pinky to index, 1.7
  rolls a second, each finger lifting ~0.45 of a curl clear, then the hand goes down: 4.4 s bouts every 10-28 s, four
  times as often once her hangry meter is over half. It reads from 1.5 m. Her lines and behaviour are unchanged.

What's left alone: Karen, Charli and Sophie's right hand aren't re-cut, so they keep the single curl; a prop in the hand
(a grip, Michael's stick) always wins over the idle layer; the skirts' simulated bones are never driven from here.

| Grip fit (contact, mm; 0 = touching) | before (2.48.6) | after |
|---|---|---|
| thumb on a mug or phone (re-cut hands) | 6-12 | 0 |
| mug: Nan / Michael / Jimmy, index-middle curl | | 0.71 / 0.52 / 0.81 |
| mug: ring and pinky curl | as the index | 0.96-0.97 (wrapping round) |
| chocolate: thumb curl | 0.6 cap (0.75 × curl) | up to 0.85 |
| deepest finger into the prop | | at most 3.9 |

Michael's mug fit leaves his ring and pinky about 28 mm off the mug's far side (his hand is large for it); the index,
middle and thumb touch. The fit runs as a background generator, so it costs nothing per frame.

Cost: the motion layer's share of the cast update (A/B in one session, 8 people, fine rig on) went from 0.104 ms
(2.48.6) to 0.116 ms, about +0.01 ms on the test machine, roughly +0.04 ms on the Quest.

---

## Sources

- F. Thomas and O. Johnston, *The Illusion of Life: Disney Animation*, Abbeville Press, 1981 (chapter 3, the twelve
  principles; "twins").
- J. Lasseter, "Principles of Traditional Animation Applied to 3D Computer Animation", *Computer Graphics* 21(4),
  SIGGRAPH '87, pp. 35-44.
  <https://courses.cs.washington.edu/courses/cse557/08wi/projects/animator/linkedItems/lasseter.pdf>
- "Twelve basic principles of animation" (overview). <https://wikiwand.com/en/Twelve_basic_principles_of_animation>
- "Follow through and overlapping action".
  <https://en.wikipedia.org/wiki/Follow_through_and_overlapping_action>
- B. Lemay, "Successive breaking of joints".
  <https://www.brianlemay.com/Pages/animationschool/animation/1stsemesteranimation/successivebreaking.html>
- J. Cooper, *Game Anim: Video Game Animation Explained*, CRC Press. Chapter excerpt "The 12 principles of animation in
  video games". <https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games>
- D. Bleja, "12 principles for game animation". <https://www.gamedeveloper.com/game-platforms/12-principles-for-game-animation>
- "Common mistakes in game animation". <https://www.gamedeveloper.com/programming/common-mistakes-in-game-animation>
- D. Rosen, "An Indie Approach to Procedural Animation", GDC 2014. <https://gdcvault.com/play/1020583>
- S. Clavet, "Motion Matching and The Road to Next-Gen Animation", GDC 2016.
  <https://www.gdcvault.com/play/1022985/Motion-Matching-and-The-Road>
- D. Holden, "Fitting Code Driven Displacement" (critically damped springs, half-life).
  <https://theorangeduck.com/page/fitting-code-driven-displacement>
- R. Juckett, "Damped Springs". <https://www.ryanjuckett.com/damped-springs/>
- Unreal Engine, `FMath::CriticallyDampedSmoothing` and `SpringMath::CriticalDoubleSpringDamper` docs.
  <https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Core/SpringMath/CriticalDoubleSpringDamper>
- T. Flash and N. Hogan, "The coordination of arm movements", *J. Neurosci.* 1985 (minimum jerk), as reviewed in
  E. Todorov 1998. <https://homes.cs.washington.edu/~todorov/papers/TodorovJNeurophys98.pdf>; and
  <https://pmc.ncbi.nlm.nih.gov/articles/PMC6565116>
- Gait initiation APAs: PLoS ONE 2013 (table: APA ~375-429 ms, CoP backward ~5 cm).
  <https://pmc.ncbi.nlm.nih.gov/articles/PMC3559329/table/pone-0055256-t001>; review
  <https://pmc.ncbi.nlm.nih.gov/articles/PMC8543010>
- M. Schenkman et al., "Whole-body movements during rising to standing from sitting", 1990.
  <https://pubmed.ncbi.nlm.nih.gov/2217543/>; sit-to-stand phases, *Front. Hum. Neurosci.* 2021.
  <https://www.frontiersin.org/articles/10.3389/fnhum.2021.678302/pdf>
- Eye-head-trunk sequencing in turns: <https://clok.uclan.ac.uk/42628/3/42628.pdf>;
  Solomon et al. on en-bloc turning: <https://www.med.upenn.edu/solomon/images/Barany2002.pdf>
- Respiratory rate: NCBI StatPearls. <https://www.ncbi.nlm.nih.gov/books/NBK482502/>
- Idle breathing for games (chest travel 1-2 cm, rates). <https://mocaponline.com/blogs/mocap-news/idle-animation-game-dev-guide>;
  shoulders trailing the chest: <https://blog.animschool.edu/tag/animated-breathing/>
- Spontaneous blinking (rate, eyelid kinematics): <https://pubmed.ncbi.nlm.nih.gov/18565090/>
- Proxemics and gaze with virtual humans: <https://link.springer.com/article/10.1007/s10055-024-00982-5>;
  <https://arxiv.org/pdf/2101.05300>; R. McDonnell et al., *TAP* 2019:
  <https://www.scss.tcd.ie/Rachel.McDonnell/papers/TAP2019.pdf>
- Contrapposto: <https://lifedrawing.academy/drawing-lessons/contrapposto>; <https://drawpaintacademy.com/contrapposto/>
- Walk cycles: R. Williams, *The Animator's Survival Kit* (12 frames a step); contact, down, passing and up poses:
  <https://www.pluralsight.com/blog/tutorials/12-steps-walk-cycle-animation>;
  <https://courses.cs.washington.edu/courses/cse459/19au/assignments/assignment_5/index.html>
- Older adults' gait: <https://pubmed.ncbi.nlm.nih.gov/26210370/>
- Realtime squash and stretch rigging: <https://area.autodesk.com/learn/courses/002-realtime-creature-rigging/18-squash-&-stretch>
- Gait biomechanics behind `js/gait.js`:
  - D. A. Winter, *The Biomechanics and Motor Control of Human Gait*, 1991
  - J. Perry and J. Burnfield, *Gait Analysis*, 2010
  - T. F. Novacheck, "The biomechanics of running", 1998
  - R. A. Mann and J. Hagy, 1980
  - H. Pontzer et al., *J Exp Biol*, 2009

Note on sources: some of these (Wikipedia, Game Developer, GDC Vault) were found by search, and their wording here is
summarised from the search results and the standard texts. Direct page fetches weren't possible from the build
environment.
