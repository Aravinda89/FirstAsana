// All eight lessons: the words, and the body position for every step.
//
// A lesson: { id, name, sanskrit, stage, why, box, care, easier, steps }
//   box     [left, right, top]   the part of the scene that must be visible, in cm
// A step: { view, say, tip, pose }, plus optional
//   from    pose to start the movement from (normally the pose of the step before)
//   move    parts that light up: a limb id, 'back' or 'head'
//   trace   points whose path is drawn as an arrow: a limb id, 'crown', 'hip', 'chest', ...
//   cues    { line: [[x, y], ...] } a dashed guide, { arrow: [[x, y], [x, y]] } an arrow placed by hand,
//           { text, on, at: [x, y] } a label tied to a body point
//   breath  'in' or 'out'        breathe this way while moving
//   hold    number of slow breaths to stay        rest   seconds to stay
//   flow    [pose on the in-breath, pose on the out-breath], repeated for the hold
//   props   things in the scene, see js/scene.js
// Front view is drawn like a mirror: the leg on the right of the screen is the learner's right leg.

const change = (pose, more) => ({ ...pose, ...more });
const both = (kind, arms, legs) => (kind === 'side' ? { aN: arms, aF: arms, lN: legs, lF: legs } : {
  aR: arms, lR: legs,
  aL: { ...arms, to: [-arms.to[0], arms.to[1]], ...(arms.mid && { mid: [-arms.mid[0], arms.mid[1]] }), bend: -(arms.bend ?? 1), dir: 180 - (arms.dir ?? -90), thumb: -(arms.thumb ?? 0) },
  lL: { ...legs, to: [-legs.to[0], legs.to[1]], ...(legs.mid && { mid: [-legs.mid[0], legs.mid[1]] }), bend: -(legs.bend ?? 1), dir: 180 - (legs.dir ?? -90), flip: -(legs.flip ?? 1) },
});

// ---------- positions used more than once ----------

const standS = { kind: 'side', hip: [0, 89], spine: [94, 88, 93], neck: 84, head: 90, ...both('side', { to: [4, 81], dir: -84, thumb: 0.8 }, { to: [-2, 8], dir: 0 }) };
const slumpS = change(standS, { hip: [0, 88.8], spine: [98, 84, 64], neck: 46, head: 72, ...both('side', { to: [14, 80], dir: -88, thumb: 0.8 }, { to: [-2, 8], dir: 0 }) });
const standF = { kind: 'front', hip: [0, 90.4], spine: [90, 90, 90], neck: 90, head: 90, ...both('front', { to: [21, 81], bend: 1, dir: -88 }, { to: [9, 8.5], bend: 1, dir: -86 }) };
const mat = (x, w) => ({ type: 'mat', x, w });

// ---------- 1. Easy Pose ----------

const cushion = { type: 'cushion', x: 0, w: 46, h: 9 };
const sitKneesUp = { kind: 'front', hip: [0, 18], spine: [90, 90, 90], neck: 90, head: 90, ...both('front', { to: [31, 15], bend: 1, dir: -80, wide: 0.5 }, { mid: [14, 45], to: [12, 8.5], dir: -84 }) };
const sitCrossed = change(sitKneesUp, both('front', { to: [19, 28], bend: 1, dir: -100, wide: 0.6 }, { mid: [34, 12], to: [-6, 7], dir: 186, shape: 'side', flip: -1 }));
const sitHands = change(sitCrossed, both('front', { to: [29, 23], bend: 1, dir: -62, wide: 0.8 }, { mid: [34, 12], to: [-6, 7], dir: 186, shape: 'side', flip: -1 }));
const crossedS = { lN: { mid: [30, 11], to: [6, 6], dir: 12 }, lF: { mid: [31, 13], to: [12, 5], dir: 4 } };
const sitTallS = { kind: 'side', hip: [0, 18.5], spine: [94, 88, 92], neck: 84, head: 90, aN: { to: [24, 21], dir: -14, flat: 1 }, aF: { to: [25, 22], dir: -14, flat: 1 }, ...crossedS };
const sitSlumpS = change(sitTallS, { hip: [-1, 18], spine: [118, 88, 52], neck: 34, head: 62 });

// ---------- 3. Standing Forward Fold ----------

const handsOnHips = { to: [-6, 96], bend: -1, dir: -20, wide: 0.4 };
const standHips = change(standS, { aN: handsOnHips, aF: handsOnHips });
const softKnees = change(standHips, { hip: [-7, 84], spine: [84, 86, 88], aN: { to: [-10, 91], dir: -20, wide: 0.4 }, aF: { to: [-10, 91], dir: -20, wide: 0.4 } });
const halfFold = change(softKnees, { hip: [-14, 81], spine: [30, 18, 12], neck: 8, head: 8, ...both('side', { to: [15, 47], dir: -100 }, { to: [-2, 8], dir: 0 }) });
const fullFold = change(halfFold, { hip: [-13, 78], spine: [-4, -34, -58], neck: -78, head: -88, ...both('side', { to: [24, 13], dir: -72 }, { to: [-2, 8], dir: 0 }) });

// ---------- 4. Cat-Cow ----------

const kneelLegs = { to: [-39.5, 4.5], bend: 1, dir: 187, kneel: true };
const handsDown = (x) => ({ to: [x, 3.6], bend: -1, dir: -6, flat: 1 });
const table = { kind: 'side', hip: [0, 48], spine: [10, 12, 14], neck: 6, head: 6, ...both('side', handsDown(41), kneelLegs) };
const cow = change(table, { spine: [-12, 10, 48], neck: 54, head: 68 });
const cat = change(table, { spine: [46, 12, -36], neck: -58, head: -66 });

// ---------- 5. Child's Pose ----------

const heelLegs = { to: [-9, 4.5], bend: 1, dir: 187, kneel: true };
const heels = { kind: 'side', hip: [-9, 20], spine: [92, 88, 92], neck: 84, head: 90, ...both('side', { to: [18, 23], dir: -12, flat: 1 }, heelLegs) };
const childHalf = change(heels, { spine: [46, 30, 16], neck: 6, head: 4, ...both('side', handsDown(62), heelLegs) });
const child = change(heels, { spine: [40, 2, -36], neck: -42, head: -15, ...both('side', { to: [77, 3.6], bend: 1, dir: -4, flat: 1 }, heelLegs) });

// ---------- 6. Cobra ----------

const proneLegs = { to: [-81, 4.6], bend: 1, dir: 188 };
const prone = { kind: 'side', hip: [0, 11.6], spine: [-2, 0, 0], neck: 4, head: 8, ...both('side', { mid: [55, 6], to: [67, 3.6], dir: 6, flat: 1 }, proneLegs) };
const proneHands = change(prone, both('side', { to: [29, 3.6], bend: -1, dir: -2, flat: 1 }, proneLegs));
const cobra = change(proneHands, { spine: [4, 18, 40], neck: 54, head: 72 });

// ---------- 7. Tree ----------

const together = { to: [2.6, 113], bend: 1, dir: 92 };
const onLeft = change(standF, { hip: [-6, 90.3], aR: { to: [16, 81], bend: 1, dir: -88 }, aL: { to: [-28, 81], bend: -1, dir: -92 }, lR: { to: [9, 10], bend: 1, dir: -86 } });
const armsOut = { aR: { to: [46, 112], bend: -1, dir: -8, wide: 0.5 }, aL: { to: [-60, 112], bend: 1, dir: 188, wide: 0.5 } };
const footLow = change(onLeft, { ...armsOut, lR: { to: [1.5, 20], bend: 1, dir: -74, shape: 'side' } });
const footCalf = change(onLeft, { ...armsOut, lR: { to: [1, 36], bend: 1, dir: -88, shape: 'side' } });
const tree = change(footCalf, { aR: { to: [-4.6, 113], bend: 1, dir: 94 }, aL: { to: [-9.4, 113], bend: -1, dir: 86 } });
const treeS = change(standS, { aN: { to: [17, 113], bend: -1, dir: 86 }, aF: { to: [16, 113], bend: -1, dir: 86 }, lN: { mid: [17, 62], to: [2, 40], dir: -84 }, lF: { to: [-3.5, 6], dir: 0 } });

// ---------- 8. Corpse Pose ----------

const sitBent = { kind: 'side', hip: [0, 12], spine: [104, 96, 88], neck: 82, head: 88, ...both('side', { to: [32, 38], dir: -40 }, { to: [44, 8], dir: 0 }) };
const lieBent = { kind: 'side', hip: [0, 12], spine: [178, 180, 178], neck: 172, head: 178, ...both('side', { to: [6, 4.5], bend: 1, dir: 0, flat: 1 }, { to: [44, 8], dir: 0 }) };
const lieFlat = change(lieBent, both('side', { to: [6, 4.5], bend: 1, dir: 0, flat: 1 }, { to: [81.5, 7.4], bend: 1, dir: 70 }));
const above = { kind: 'front', hip: [0, 0], spine: [180, 180, 180], neck: 180, head: 180, eyes: 'open' };
const lieNarrow = { ...above, aR: { to: [10, 21], bend: 1, dir: 2 }, aL: { to: [10, -21], bend: -1, dir: -2 }, lR: { to: [81, 8], bend: 1, dir: 6 }, lL: { to: [81, -8], bend: -1, dir: -6 } };
const lieWide = { ...above, eyes: 'shut', aR: { to: [-6, 53], bend: 1, dir: 46, thumb: -0.9, wide: 1 }, aL: { to: [-6, -53], bend: -1, dir: -46, thumb: 0.9, wide: 1 }, lR: { to: [79, 20], bend: 1, dir: 26 }, lL: { to: [79, -20], bend: -1, dir: -26 } };
const sideCurl = { kind: 'side', hip: [4, -10], spine: [172, 168, 160], neck: 156, head: 166, aN: { to: [-24, 30], bend: 1, dir: 100, wide: 0.6 }, aF: { to: [-66, 12], bend: 1, dir: 176, wide: 0.5 }, lN: { to: [36, 2], bend: 1, dir: 20 }, lF: { to: [40, 6], bend: 1, dir: 20 } };

export const STAGES = ['Sit', 'Stand', 'Floor', 'Balance', 'Rest'];

export const POSES = [
  {
    id: 'easy', name: 'Easy Pose', sanskrit: 'Sukhasana', stage: 'Sit', box: [-56, 56, 116], cover: 2,
    why: 'A comfortable way to sit, and the best place to learn slow breathing.',
    care: 'If you have a knee or hip injury, or crossing your legs hurts, sit on a chair with both feet flat on the floor.',
    easier: {
      say: 'Sit on a chair, both feet flat on the floor.', tip: 'Everything else stays the same: tall back, soft shoulders, slow breaths.', view: 'side',
      props: [mat(12, 120), { type: 'chair', x: -4, h: 41 }],
      pose: { kind: 'side', hip: [0, 52], spine: [94, 88, 92], neck: 84, head: 90, ...both('side', { to: [29, 60], dir: -12, flat: 1 }, { to: [38, 8.4], dir: 0 }) }, box: [-52, 62, 140],
    },
    steps: [
      { view: 'front', say: 'Sit on the edge of a firm cushion, feet on the floor.', tip: 'A folded blanket works too. It makes sitting tall much easier.', props: [mat(0, 110), cushion], pose: sitKneesUp, from: sitKneesUp, cues: [{ text: 'Cushion', on: [-20, 14], at: [-38, 34] }] },
      { view: 'front', say: 'Cross your shins and let your knees drop out to the sides.', tip: 'Each foot goes under the opposite knee. Your knees do not have to touch the floor.', props: [mat(0, 110), cushion], pose: sitCrossed, move: ['lL', 'lR'], trace: ['lR.mid', 'lL.mid'] },
      { view: 'front', say: 'Rest your hands on your knees.', tip: 'Let your arms be heavy.', props: [mat(0, 110), cushion], pose: sitHands, move: ['aL', 'aR'], trace: ['aL', 'aR'] },
      { view: 'side', say: 'Sit tall, as if a string lifts the top of your head.', tip: 'Then let your shoulders drop, away from your ears.', props: [mat(8, 110), { ...cushion, x: -4, w: 38 }], from: sitSlumpS, pose: sitTallS, move: ['back', 'head'], trace: ['crown'], cues: [{ line: [[-16, 12], [-16, 96]] }, { text: 'Long back', on: [-9, 44], at: [-26, 62] }] },
      { view: 'front', say: 'Stay for 5 slow breaths.', tip: 'Breathe through your nose, down into your belly.', props: [mat(0, 110), cushion], pose: change(sitHands, { eyes: 'shut' }), from: change(sitHands, { eyes: 'shut' }), hold: 5 },
    ],
  },
  {
    id: 'mountain', name: 'Mountain Pose', sanskrit: 'Tadasana', stage: 'Stand', box: [-52, 52, 184], cover: 3,
    why: 'Standing well. Every other standing pose starts from here.',
    care: 'If you have low blood pressure or often feel dizzy, stand next to a wall. If you feel dizzy, sit down.',
    easier: {
      say: 'Stand with your back against a wall.', tip: 'The wall shows you what straight feels like, and it keeps you steady.', view: 'side',
      props: [mat(6, 90), { type: 'wall', x: -13 }], pose: change(standS, {}), box: [-52, 52, 184],
    },
    steps: [
      { view: 'front', say: 'Stand with your feet as wide as your hips.', tip: 'Point your toes straight ahead.', props: [mat(0, 100)], from: change(standF, { lR: { to: [3.5, 8.5], bend: 1, dir: -88 }, lL: { to: [-3.5, 8.5], bend: -1, dir: -92 } }), pose: standF, move: ['lL', 'lR'], cues: [{ line: [[-9, 0], [-9, 88]] }, { line: [[9, 0], [9, 88]] }, { text: 'Hip width', on: [9, 60], at: [36, 58] }] },
      { view: 'side', say: 'Press both feet down and straighten your legs.', tip: 'Keep your knees a tiny bit soft. Do not lock them.', props: [mat(4, 100)], from: change(slumpS, { hip: [-9, 79], ...both('side', { to: [6, 71], dir: -88, thumb: 0.8 }, { to: [-2, 8], dir: 0 }) }), pose: slumpS, move: ['lN', 'lF'], cues: [{ text: 'Knees soft', on: 'lN.mid', at: [36, 60] }, { text: 'Feet flat', on: [10, 2], at: [38, 20] }] },
      { view: 'side', say: 'Grow tall, and roll your shoulders back and down.', tip: 'Lift the top of your head. Your chin stays level.', props: [mat(4, 100)], pose: standS, move: ['back', 'head'], trace: ['crown'], cues: [{ line: [[-17, 2], [-17, 172]] }, { text: 'Shoulders down', on: 'shoulder', at: [38, 118] }] },
      { view: 'front', say: 'Turn your palms to face forward.', tip: 'Arms long by your sides, fingers relaxed.', props: [mat(0, 100)], from: standF, pose: change(standF, { aR: { to: [23, 81.5], bend: 1, dir: -84, thumb: 1, wide: 1 }, aL: { to: [-23, 81.5], bend: -1, dir: -96, thumb: -1, wide: 1 } }), move: ['aL', 'aR'], cues: [{ text: 'Palms forward', on: 'aR', at: [38, 58] }] },
      { view: 'front', say: 'Stand still for 5 slow breaths.', tip: 'Feel your weight spread evenly over both feet.', props: [mat(0, 100)], pose: change(standF, { aR: { to: [23, 81.5], bend: 1, dir: -84, thumb: 1, wide: 1 }, aL: { to: [-23, 81.5], bend: -1, dir: -96, thumb: -1, wide: 1 } }), hold: 5 },
    ],
  },
  {
    id: 'fold', name: 'Standing Forward Fold', sanskrit: 'Uttanasana', stage: 'Stand', box: [-56, 66, 184], cover: 3,
    why: 'Stretches the backs of your legs and lets your back hang loose.',
    care: 'Skip this if you have a back, hip, leg or shoulder injury. If you have glaucoma or severe high blood pressure, ask your doctor first.',
    easier: {
      say: 'Fold only halfway, with your hands on a chair.', tip: 'Keep your back long and flat. This is a full stretch too.', view: 'side',
      props: [mat(10, 130), { type: 'chair', x: 62, h: 46, flip: 1 }],
      pose: change(halfFold, { hip: [-16, 82], spine: [14, 2, -4], neck: -4, head: -2, ...both('side', { to: [64, 50], bend: -1, dir: -6, flat: 1 }, { to: [-10, 8], dir: 0 }) }), box: [-50, 88, 150],
    },
    steps: [
      { view: 'side', say: 'Stand tall and put your hands on your hips.', tip: 'Feet as wide as your hips.', props: [mat(4, 110)], from: standS, pose: standHips, move: ['aN', 'aF'], cues: [{ text: 'Hands on hips', on: 'aN', at: [-40, 120] }] },
      { view: 'side', say: 'Bend your knees a little.', tip: 'Keep them bent all the way down, so your lower back stays long.', props: [mat(4, 110)], pose: softKnees, move: ['lN', 'lF'], cues: [{ text: 'Knees soft', on: 'lN.mid', at: [42, 62] }] },
      { view: 'side', say: 'Breathe out and tip forward from your hips.', tip: 'Fold where your legs meet your body, not at your waist. Back stays long.', props: [mat(4, 110)], pose: halfFold, move: ['back', 'head'], trace: ['crown'], breath: 'out', cues: [{ text: 'Fold here', on: 'hip', at: [-40, 104] }] },
      { view: 'side', say: 'Let your head and arms hang down. Stay for 3 slow breaths.', tip: 'Hands can rest on your shins, on blocks or on the floor. You do not need to reach your toes.', props: [mat(4, 110)], pose: fullFold, move: ['head', 'aN', 'aF'], trace: ['crown'], hold: 3 },
      { view: 'side', say: 'Hands to hips, breathe in, and come up slowly with a long back.', tip: 'Knees stay bent on the way up. Stand still for a moment at the top.', props: [mat(4, 110)], pose: standHips, move: ['back', 'head'], trace: ['crown'], breath: 'in' },
    ],
  },
  {
    id: 'catcow', name: 'Cat-Cow', sanskrit: 'Marjaryasana Bitilasana', stage: 'Floor', box: [-66, 102, 104], cover: 2,
    why: 'Moves your back gently, in time with your breath.',
    care: 'Sore knees: put a folded blanket under them. Sore wrists: rest on your forearms or make fists. Sore neck: keep your head in line with your back.',
    easier: {
      say: 'Do the same movement sitting on a chair.', tip: 'Hands on your knees. Breathe in and lift your chest, breathe out and round your back.', view: 'side',
      props: [mat(12, 120), { type: 'chair', x: -4, h: 41 }],
      pose: { kind: 'side', hip: [0, 52], spine: [74, 82, 112], neck: 104, head: 104, ...both('side', { to: [31, 59], dir: -20, flat: 1 }, { to: [38, 8.4], dir: 0 }) },
      flow: [
        { kind: 'side', hip: [0, 52], spine: [74, 82, 112], neck: 104, head: 104, ...both('side', { to: [31, 59], dir: -20, flat: 1 }, { to: [38, 8.4], dir: 0 }) },
        { kind: 'side', hip: [0, 52], spine: [126, 92, 48], neck: 26, head: 44, ...both('side', { to: [31, 59], dir: -20, flat: 1 }, { to: [38, 8.4], dir: 0 }) },
      ], box: [-52, 62, 140],
    },
    steps: [
      { view: 'side', say: 'Come onto your hands and knees.', tip: 'Hands under your shoulders. Knees under your hips.', props: [mat(14, 164)], from: change(heels, { hip: [-39.5, 20], ...both('side', { to: [-12, 23], dir: -12, flat: 1 }, kneelLegs) }), pose: table, move: ['aN', 'aF', 'lN', 'lF'], cues: [{ line: [[42, 0], [42, 72]] }, { line: [[0, 0], [0, 62]] }] },
      { view: 'side', say: 'Breathe in. Let your belly drop and lift your chest.', tip: 'This is Cow. Look forward, not up at the ceiling.', props: [mat(14, 164)], pose: cow, move: ['back', 'head'], trace: ['crown'], breath: 'in', cues: [{ text: 'Belly down', on: [16, 34], at: [18, 14] }] },
      { view: 'side', say: 'Breathe out. Push the floor away and round your back up.', tip: 'This is Cat. Let your head hang. Do not force your chin down.', props: [mat(14, 164)], pose: cat, move: ['back', 'head'], trace: ['crown'], breath: 'out', cues: [{ text: 'Back up', on: [18, 74], at: [-22, 84] }] },
      { view: 'side', say: 'Keep going for 5 slow breaths.', tip: 'In for Cow, out for Cat. Let your breath lead and your back follow.', props: [mat(14, 164)], pose: cow, flow: [cow, cat], hold: 5 },
      { view: 'side', say: 'Come back to a flat back and rest.', tip: 'Head in line with your back, eyes on the floor.', props: [mat(14, 164)], from: cat, pose: table, move: ['back', 'head'] },
    ],
  },
  {
    id: 'child', name: 'Child’s Pose', sanskrit: 'Balasana', stage: 'Floor', box: [-52, 106, 112], cover: 2,
    why: 'A resting pose. Come here any time you need a break.',
    care: 'Skip this if you have a knee injury. If you are pregnant, spread your knees wide to leave room for your belly.',
    easier: {
      say: 'Put a cushion under your head and a blanket on your heels.', tip: 'Use them if your head does not reach the floor, or your hips do not reach your heels.', view: 'side',
      props: [mat(22, 150), { type: 'cushion', x: 60, w: 34, h: 12 }, { type: 'roll', x: -14, y: 13, r: 5 }],
      pose: change(child, { hip: [-9, 26], spine: [34, 6, -18], neck: -40, head: -21, ...both('side', { to: [74, 3.6], bend: 1, dir: -4, flat: 1 }, heelLegs) }), box: [-52, 110, 98],
    },
    steps: [
      { view: 'side', say: 'Kneel, and sit back on your heels.', tip: 'Big toes touching. Knees together or slightly apart, whichever feels better.', props: [mat(22, 150)], from: change(table, { hip: [30.5, 48], ...both('side', handsDown(71.5), heelLegs) }), pose: heels, move: ['lN', 'lF'] },
      { view: 'side', say: 'Breathe out and walk your hands forward.', tip: 'Keep your hips heavy on your heels.', props: [mat(22, 150)], pose: childHalf, move: ['aN', 'aF'], trace: ['aN'], breath: 'out' },
      { view: 'side', say: 'Lower your chest to your thighs and rest your head on the mat.', tip: 'Arms long in front of you, or back beside your legs.', props: [mat(22, 150)], pose: child, move: ['back', 'head'], trace: ['crown'] },
      { view: 'side', say: 'Rest here for 5 slow breaths.', tip: 'Feel your back widen each time you breathe in.', props: [mat(22, 150)], pose: change(child, { eyes: 'shut' }), hold: 5 },
      { view: 'side', say: 'Hands under your shoulders. Breathe in and slowly sit up.', tip: 'Push with your hands and let your head come up last.', props: [mat(22, 150)], from: child, pose: heels, move: ['aN', 'aF', 'back'], trace: ['crown'], breath: 'in' },
    ],
  },
  {
    id: 'cobra', name: 'Cobra Pose', sanskrit: 'Bhujangasana', stage: 'Floor', box: [-106, 104, 84], cover: 2,
    why: 'Opens your chest and wakes up the muscles along your back.',
    care: 'Skip this if you are pregnant, have had recent belly surgery, or have a back, arm or shoulder injury. Sore wrists: use the easier way.',
    easier: {
      say: 'Rest on your forearms instead of your hands.', tip: 'This is called Sphinx Pose. Elbows under your shoulders, chest gently lifted.', view: 'side',
      props: [mat(-3, 204)], pose: change(cobra, { spine: [8, 24, 46], neck: 62, head: 78, ...both('side', { mid: [35, 4.4], to: [59, 4], dir: -4, flat: 1 }, proneLegs) }), box: [-106, 104, 84],
    },
    steps: [
      { view: 'side', say: 'Lie on your belly with your legs long.', tip: 'Tops of your feet on the mat.', props: [mat(-3, 204)], from: prone, pose: prone, cues: [{ text: 'Tops of feet down', on: [-88, 4], at: [-70, 30] }] },
      { view: 'side', say: 'Put your hands under your shoulders.', tip: 'Elbows bent and close to your ribs.', props: [mat(-3, 204)], pose: proneHands, move: ['aN', 'aF'], cues: [{ text: 'Elbows in', on: 'aN.mid', at: [-10, 46] }] },
      { view: 'side', say: 'Breathe in and lift your head and chest a little.', tip: 'Your back does the lifting. Hands only help. Hips stay on the mat.', props: [mat(-3, 204)], pose: cobra, move: ['back', 'head'], trace: ['crown'], breath: 'in', cues: [{ text: 'Hips stay down', on: [-2, 10], at: [-34, 40] }] },
      { view: 'side', say: 'Hold for 3 slow breaths.', tip: 'Shoulders down, away from your ears. Neck long. Come down if your lower back pinches.', props: [mat(-3, 204)], pose: cobra, hold: 3 },
      { view: 'side', say: 'Breathe out and lower down slowly.', tip: 'Turn your head to one side and rest.', props: [mat(-3, 204)], pose: proneHands, move: ['back', 'head'], trace: ['crown'], breath: 'out' },
    ],
  },
  {
    id: 'tree', name: 'Tree Pose', sanskrit: 'Vrksasana', stage: 'Balance', box: [-66, 66, 184], cover: 4,
    why: 'Teaches balance. Wobbling is normal, and it is how you learn.',
    care: 'Skip this if you have a knee, hip or ankle injury. If your balance is poor, use the easier way with a wall.',
    easier: {
      say: 'Keep your toes on the floor and one hand on a wall.', tip: 'Rest your heel on your other ankle. Lift the foot higher only when this feels steady.', view: 'front',
      props: [mat(0, 110), { type: 'wall', x: -62 }],
      pose: change(footLow, { aL: { to: [-58, 122], bend: 1, dir: 100, wide: 0.7 }, aR: { to: [13, 92], bend: 1, dir: 200, wide: 0.5 } }), box: [-70, 60, 184],
    },
    steps: [
      { view: 'front', say: 'Stand tall and move your weight onto your left foot.', tip: 'This picture works like a mirror: your left is on the left.', props: [mat(0, 110)], from: standF, pose: onLeft, move: ['lL'], cues: [{ arrow: [[12, 94], [-20, 94]] }, { text: 'Weight here', on: [-10, 4], at: [-32, 26] }] },
      { view: 'front', say: 'Put your right heel on your left ankle, toes on the floor.', tip: 'Turn your right knee out to the side. Arms out for balance.', props: [mat(0, 110)], pose: footLow, move: ['lR'], trace: ['lR.mid'], cues: [{ text: 'Knee out', on: 'lR.mid', at: [50, 72] }] },
      { view: 'front', say: 'Slide your foot up to your calf.', tip: 'Below the knee or above it, but never press on the knee itself.', props: [mat(0, 110)], pose: footCalf, move: ['lR'], trace: ['lR'], cues: [{ text: 'Not on the knee', on: [-14, 49], at: [-34, 62] }] },
      { view: 'side', say: 'Look at one spot that does not move.', tip: 'Pick something in front of you. Still eyes make a still body.', props: [mat(4, 110), { type: 'spot', x: 60, y: 160 }], from: treeS, pose: treeS, move: ['head'], cues: [{ line: [[16, 160], [56, 160]] }] },
      { view: 'front', say: 'Bring your palms together. Stay for 4 slow breaths.', tip: 'If you wobble, put your toes down and start again.', props: [mat(0, 110)], from: footCalf, pose: tree, move: ['aL', 'aR'], trace: ['aL', 'aR'], hold: 4 },
      { view: 'front', say: 'Lower your foot slowly. Now do the other side.', tip: 'Start again from step 1 and swap left and right.', props: [mat(0, 110)], from: tree, pose: standF, move: ['lR'], trace: ['lR'] },
    ],
  },
  {
    id: 'corpse', name: 'Corpse Pose', sanskrit: 'Savasana', stage: 'Rest', box: [-98, 102, 84], cover: 2,
    why: 'Lying still at the end, so your body can rest. Do not skip it.',
    care: 'If you are pregnant, lie on your side instead of your back. If you have a serious back injury, ask your doctor first.',
    easier: {
      say: 'Put a rolled blanket under your knees.', tip: 'This takes the strain off your lower back. A thin pillow under your head helps too.', view: 'side',
      props: [mat(3, 198), { type: 'roll', x: 40, y: 8, r: 8 }, { type: 'cushion', x: -68, w: 26, h: 5 }],
      pose: change(lieFlat, { neck: 166, head: 172, eyes: 'shut', ...both('side', { to: [6, 4.5], bend: 1, dir: 0, flat: 1 }, { to: [76, 7.4], bend: 1, dir: 66 }) }), box: [-98, 102, 84],
    },
    steps: [
      { view: 'side', say: 'Sit with your knees bent and your feet flat.', tip: 'Keep a blanket near you, in case you feel cold.', props: [mat(3, 198)], from: sitBent, pose: sitBent },
      { view: 'side', say: 'Slowly lower your back to the mat.', tip: 'Use your hands for support. Your head goes down last.', props: [mat(3, 198)], pose: lieBent, move: ['back', 'head'], trace: ['crown'], breath: 'out' },
      { view: 'side', say: 'Slide your legs out straight, one at a time.', tip: 'If your lower back feels tight, keep your knees bent.', props: [mat(3, 198)], pose: lieFlat, move: ['lN', 'lF'], trace: ['lN'] },
      { view: 'above', say: 'Let your feet fall open. Move your arms away from your body, palms up.', tip: 'You are looking down from above.', props: [], box: [-98, 102, 68], from: lieNarrow, pose: change(lieWide, { eyes: 'open' }), move: ['aL', 'aR', 'lL', 'lR'], trace: ['aL', 'aR'] },
      { view: 'above', say: 'Close your eyes and rest for 5 minutes.', tip: 'Breathe normally. If your mind wanders, come back to your breath.', props: [], box: [-98, 102, 68], pose: lieWide, rest: 300 },
      { view: 'above', say: 'Bend your knees and roll onto one side.', tip: 'Rest there for a moment, then push up with your hands to sit.', props: [], box: [-98, 102, 68], from: sideCurl, pose: sideCurl },
    ],
  },
];
