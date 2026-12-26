# First Asana

Learn eight beginner yoga poses, one small step at a time. A drawn person moves into each pose while you follow. It runs in the browser on computers and phones.

**Try it: https://aravinda89.github.io/FirstAsana/**

## What is in it

- **Eight poses in order**: Easy Pose, Mountain, Standing Forward Fold, Cat-Cow, Child's Pose, Cobra, Tree, Corpse Pose.
- **One instruction per screen**, with a Next button and small pictures of every step.
- **Moving pictures**: the part that moves lights up, an arrow shows the way, and a faint shadow shows where you came from.
- **The clearest view for each step**: from the side, from the front like a mirror, or from above.
- **A breathing circle** that counts your breaths while you hold a pose.
- **An easier way** and a safety note for every pose.
- Your finished poses are remembered in your own browser. Nothing is sent anywhere.

## Run it

You need Node.js. Then:

```
npm run serve
```

Open http://localhost:8100. The fonts need internet; everything else works without it.

## Check it

The first two lines are needed only once.

```
npm install
npm run setup
npm run check
```

This checks every body position, clicks through every lesson in a hidden browser, and saves pictures to `tools/out/`.

## Is the advice safe

The steps and safety notes follow the sources in [docs/sources.md](docs/sources.md). No teacher or doctor has checked the app. It cannot see you, so ask a teacher or doctor when you are unsure.
