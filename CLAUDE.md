# First Asana

Web app that teaches complete beginners yoga poses, one small step at a time. Plain JS modules and SVG, no build step, no libraries on the page. Sister projects: the Corolla Axio 3D and Honda CD200 viewers.

## Files

| File | Holds |
|---|---|
| `js/data/poses.js` | All eight lessons: words, body positions, labels, props. The format is explained at the top |
| `js/figure.js` | The person: turns a pose into joints, and joints into drawn shapes. `between` moves from one pose to another |
| `js/scene.js` | Floor, mat, props, arrows, labels, and `Stage`, which plays a step |
| `js/app.js` | The two screens, buttons, progress, addresses (`#/tree/3`) |
| `tools/check.mjs` | The test: body positions, click-through, pictures |
| `tools/sheet.mjs` | Draws every step of a pose on one sheet: `node tools/sheet.mjs tree` |

## Conventions

- Centimetres. x right, y up, top of the mat is y = 0. Angles in degrees, 0 = right, 90 = up. The side figure faces right.
- Front view is a mirror: the leg on the right of the screen is the learner's right leg.
- Hands and feet have a target place and the elbow or knee is worked out, so bones keep their length. Give `mid` by hand only when a limb points at the viewer.
- Marigold means "this moves" or "do this next". Do not use it for anything else.
- One instruction per step, 15 words at most, plain English. The tip adds one thing. Labels only when they say something the instruction does not.
- Pick the view (side, front, above) that makes the step clearest.
- **Never invent advice.** Technique, safety notes and hold times need a source in `docs/sources.md`; our own choices are listed there too.
- Every pose needs a safety note (`care`) and an easier way (`easier`).

## Testing

`npm run check` after every change, then look at the pictures in `tools/out/`. To save time run `--clicks`, `--pictures`, `--size=390x844` and `--size=844x390` side by side. After changing a pose, look at its sheet first.

## Decisions

- 2D, not 3D: a pose is clear from one good angle, and it stays light on phones (the owner asked for whatever is easiest to follow).
- Version 1 is eight poses for complete beginners, from sitting to resting.

## Ideas for later versions

1. A voice that reads the steps, so the learner need not look at the screen.
2. The first 7 days: one short lesson a day.
3. Common mistakes: wrong and right side by side.
4. A slow Sun Salutation from poses already learned.
5. Short routines: morning, after sitting all day, before sleep.
6. Sinhala or other languages.
