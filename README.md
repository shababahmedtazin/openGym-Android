<div align="center">

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/hero-light.png">
  <img src="assets/readme/hero-dark.png" alt="openGym: the gym tracker that lives on your phone" width="100%">
</picture>
</p>

<a href="https://github.com/shababahmedtazin/openGym-Android/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/shababahmedtazin/openGym-Android/test.yml?branch=android-only&label=tests&style=flat-square&labelColor=0c0e12&color=a3e635" alt="Tests"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-a3e635?style=flat-square&labelColor=0c0e12&color=a3e635" alt="AGPL-3.0"></a>

[Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)

</div>

# openGym — Android only

This is a fork of [openGym](https://github.com/DuarteSantos8/openGym) (v1.4.5), trimmed
down to the Android app and nothing else. There is no server, no web app, no iPhone app,
no Docker images and no self-hosting here: the phone app works on its own, your data
stays on your phone, and there is no account, no subscription, no ads and no telemetry.

Everything in this fork lives on the `android-only` branch. `main` is kept untouched as a
copy of upstream, so the trim can always be compared against it.

## Why this fork

The full openGym is a self-hosted system: a server, a web app and phone apps that talk to
it. This fork is for people who only want the Android app — install it, train, and keep
every workout, plan and body measurement in the app's private storage on the device.

## Features

**Planning**

- A routine per weekday over a library of **over 5,600 exercises** with animated demos, searchable and
  browsable by muscle on a body map. Filter by the equipment you own.
- Four starter plans (Push/Pull/Legs, Upper/Lower, Full Body, 5×5) that load as ordinary,
  editable routines.
- Every session on the Plan page and today's on Home carries a tiny body map with the muscles it
  works lit up, so you know Leg Day is legs before you open it.
- Move a session to another day without touching the weekly plan. The week starts on Monday or
  Sunday, your choice.
- Or skip the weekdays altogether: a **rotation** (A, B, C, A, ...) where the next session is
  simply the next one you haven't done, however the week went.
- Supersets, warm-up sets, drop sets and rest-pause, timed exercises (planks, hangs, carries),
  cardio by time and speed, rest time per exercise, planned deloads.
- Your own exercises, with your own photo, GIF or short video.

**Training**

- Guided sessions: today's workout starts itself, weights are pre-filled from last time, a rest
  timer runs between sets, PRs are detected as you go. On a rest day it tells you when the next
  session is.
- A quiet workout screen: one menu per exercise, the set number as the set's own menu, card or
  list view.
- Optional effort column as RIR or RPE, colour-coded, with a plain-language line per level.
- Plate math for barbell, EZ bar, trap bar and Smith machine, worked out from the plates you own.
  Train in more than one place? Each gym keeps its own plates, dumbbells, bars and machine stacks,
  and the phone can switch to the gym you just walked into.
- Bodyweight exercises know they carry no load: log reps, add a dip belt if you use one.
- Per-side reps for lunges and single-arm work, the screen stays awake while you train, and a
  rest-timer alert can flash the screen for loud gyms.
- Swipe a set left to delete it (with Undo) or right to copy it. Pyramid sets with their own reps
  and rest per set, and a scroll wheel for any rest time up to 15 minutes, or no timer at all.
- Machine taken? A planned backup exercise swaps in with one tap and keeps the slot's sets and reps.
  Machines can carry their real weight stack, odd steps included, and progression sticks to it.
- The session's volume runs live at the end of the progress bar.

**Progress**

- Progression rules per routine or per exercise: linear, Greyskull LP, double progression through a
  visible rep range, triple progression (reps, then sets, then load), or adding time. Each target explains why it is that number; missed reps never
  add load, stalls trigger a deload.
- Estimated 1RM per exercise with its own curve, Structural Balance ratios (Poliquin, Thibaudeau,
  ATG), a year-long activity heatmap.
- A muscle map in three modes: where your volume went, what is still recovering, and what has gone
  untrained.
- Body-weight chart against a goal line, with your weekly rate and an optional lose, gain or hold
  range, and progress photos on a timeline with a before/after slider.
- Lifts as a percentage of body weight, and a running total of everything you've ever lifted.
- Edit any saved workout after the fact, log one you did on paper, or move it to the right date.
  Records are re-read from the corrected history.

**Your data**

- No account, no server: everything is stored in the app's private storage on your phone.
- Import from FitNotes, Strong, Hevy (CSV or API key) and Apple Health weight exports. Export
  everything as one JSON file, or your workouts and body data as a spreadsheet (CSV).
- Share a plan as a small file or print it as a PDF.
- Back up to your own WebDAV folder daily, and restore it on a new phone
  ([docs/WEBDAV_BACKUP.md](docs/WEBDAV_BACKUP.md)).
- 26 languages, including right-to-left Arabic and Persian, and Traditional Chinese. Exercise names and
  instructions are translated for most of them.

**On the phone and the wrist**

- The Android app works on its own (no server, no account). Rest timer in the notification shade,
  reminders, and Health Connect in both directions: workouts go out, weigh-ins and heart rate per
  set come back in.
- A gym reminder, off by default: walk into one of your gyms and the phone nudges you to hit
  Start. Once a day at most, never after you trained, and your gyms stay on the phone.
- A Wear OS watch app: tick off sets, RPE or RIR right on the wrist, a full-screen rest countdown,
  heart rate per set, and complications. Details: [docs/WEAR_OS.md](docs/WEAR_OS.md).

**Only what you use**

- [Modules](docs/MODULES.md): switch whole parts of the app on and off in Settings → Modules, from
  "Just training" to "Everything". Body, Health, Motivation, the Coach, seasonal themes and more
  each disappear completely while they're off, and nothing is deleted.

**Optional extras, off by default**

- An [AI coach](docs/AI_COACH.md) that drafts a week of routines and later suggests changes based on
  what you logged, and answers questions about your training. You approve every change. It runs
  on the phone alone, with your own provider key (Anthropic, OpenAI, Gemini or
  any OpenAI-compatible endpoint, Ollama included).
- [Integrations](docs/INTEGRATIONS.md) in one place: Health Connect, imports, and your watch
  or scale.

The full list of what changed release by release is in the [changelog](CHANGELOG.md) (upstream's).

## Get the app

The Android app is built by CI on every push to `android-only`: the **Tests** workflow
uploads a debug build of the `offline` flavour
(`opengym-offline-debug-apk`, kept a week) under
[Actions](https://github.com/shababahmedtazin/openGym-Android/actions/workflows/test.yml).
Sideload that APK on your phone to try it. It uses its own package
(`ch.duartesantos.opengym.offline.test`), so it installs next to any other openGym build.

## Build it yourself

You need Node 26, Java 21 and the Android SDK (Android Studio, or the command-line tools).

```bash
git clone https://github.com/shababahmedtazin/openGym-Android
cd openGym-Android
git checkout android-only
cd frontend
npm ci --ignore-scripts
npm run build:mobile   # Vite build (mobile flavour) + Capacitor sync
cd android
./gradlew assembleSideloadDebug
```

The debug APK lands in `frontend/android/app/build/outputs/apk/sideload/debug/`.
Other flavours: `./gradlew assembleFdroidRelease` (no Google Play services, Firebase or
ML Kit) and `./gradlew assembleOfflineDebug` (no `INTERNET` permission, no network SDK,
no Google). Signing a release build is the release machine's job
(`scripts/android/build-release.sh`). Details: [docs/MOBILE.md](docs/MOBILE.md) and
[docs/APP_STORES.md](docs/APP_STORES.md).

## How it works

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/architecture-dark.png">
  <img src="docs/diagrams/architecture.png" alt="Architecture: the React frontend built by Vite, wrapped in Capacitor for Android." width="520">
</picture>
</p>

- **`frontend/`** is React 19 and Vite (React Router, Zustand), wrapped in Capacitor for
  Android. `frontend/android/` is the native shell (Java plugins, Wear OS watch app in
  `frontend/android/wear/`).
- **`api/coach/core/`** is the shared Coach code the phone imports directly
  (`frontend/src/lib/coach-local.js`, `streak.js`, `routine-library.js`, ...): the local
  AI-coach pipeline, streaks, the routine library and starter plans. It lives under `api/`
  upstream, but it is phone code, not the server — the server (`api/server.js` and the
  rest of `api/`) is gone from this fork.
- **`catalogue/`** is the exercise database (over 5,600 exercises) and its media
  (180 px stills and clips, © GymVisual — see the licence note below).
- **`routines/`** is the community routine library, and **`scripts/`** holds the build
  and release helpers.

The [architecture overview](docs/ARCHITECTURE.md) has the longer version, with diagrams of the
frontend, the exercise media and the watch.

The training logic (progression rules, 1RM, how a logged session is read back) lives in pure
functions under `frontend/src/lib/` with tests beside them. Run them with `npm test` in
`frontend/`; the full check (tests, web build, catalogue, routines, Android build) runs in
CI as the **Tests** workflow (`.github/workflows/test.yml`).

## Documentation

The [documentation index](docs/README.md) sorts every guide by who it's for. The most used ones:

| I want to | Read |
|---|---|
| Get a quick answer | [FAQ](docs/FAQ.md) |
| Use the Android app or the Wear OS watch | [Phone app](docs/MOBILE.md) |
| Bring my history from another app | [Importing data](docs/DATA_IMPORTS.md) |
| Turn on the AI coach | [AI coach](docs/AI_COACH.md) |
| Contribute code | [Contributing](CONTRIBUTING.md) |
| Report a security problem | [Security](SECURITY.md) |

## Roadmap

This fork follows upstream's releases; the full plan is in [ROADMAP.md](ROADMAP.md), and
upstream's issues sit in the
[GitHub milestones](https://github.com/DuarteSantos8/openGym/milestones).

| Release | When | Theme |
|---|---|---|
| v1.4.5 | released Nov 2026 | The watch redesign on all three watches with one shared rest timer, Garmin in its store, circuits, a live widget, a Coach that acts, trainers and gyms, OIDC, a community library |
| v1.4.6 | Dec 2026 | Google Play for everyone, F-Droid, Wear OS out of beta, set marks and calories from the watch, routine folders, the fixes waiting in review |

## Community

Upstream openGym lives on:

- **[Discord](https://discord.gg/e62jY6fwVb)** for release announcements and quick back-and-forth.
- **[Discussions](https://github.com/DuarteSantos8/openGym/discussions)** for questions and ideas
  you want the next person to find by searching.
- **[Issues](https://github.com/DuarteSantos8/openGym/issues)** for reproducible bugs in upstream.

For this fork, open an issue or a pull request here:
[shababahmedtazin/openGym-Android](https://github.com/shababahmedtazin/openGym-Android).
Pull requests are welcome; start with [CONTRIBUTING.md](CONTRIBUTING.md).

## How openGym is built

People have asked about this, so plainly: **openGym is developed with
[Claude Code](https://claude.com/claude-code)**, Anthropic's coding agent. A large share of the
code, tests and documentation is drafted in Claude Code sessions, and the repository carries a
[`CLAUDE.md`](CLAUDE.md) with the project context those sessions start from.

What that does and doesn't mean:

- **A person decides and ships.** What goes in, what gets reviewed and merged, and every release
  are the maintainer's call. Changes are tested on a staging instance and on real phones before
  they are tagged.
- **Tests hold the logic in place.** The training logic is covered by unit tests, and pull requests
  run the frontend suite in CI. That is the guard against plausible-looking code
  that is wrong, whoever or whatever wrote it.
- **The app itself doesn't need an LLM.** Nothing in a default install calls an AI service. The AI
  coach is opt-in, and the coach only talks to the provider you configure, with
  your own key.

## License

**openGym's own code** is licensed under the [GNU AGPL v3.0](LICENSE). You can use,
modify and share it; if you run a modified version as a network service, you have to offer that
version's source under the same license.

> [!IMPORTANT]
> **The exercise media is not covered by that license.** The stills and animations are
> © Aliaksandr Makatserchyk, [Gym visual](https://gymvisual.com/), licensed for use in openGym only:
> 180 px in this repository and on self-hosted servers, larger only inside the app packages. A
> non-commercial fork may keep them unmodified with the notice; anything else needs your own licence
> from gymvisual.com. The exercise text in `catalogue/` is openGym's and open to contributions.

**Contributing:** pull requests are signed off once with the [Contributor License Agreement](CLA.md):
you keep the copyright in your work, openGym may use and relicense it (so the app can stay in the
App Store and Google Play long term), and every version released under the AGPL stays AGPL.

Full third-party notices, including the body-diagram geometry, are in [NOTICE.md](NOTICE.md).
