# openGym documentation — Android-only fork

Pick the part that matches what you're doing. If you just have a question, try the
[FAQ](FAQ.md) first.

This fork is the Android app only: no server, no web app, no iPhone app. Anything
about self-hosting, the API, the MCP server or iOS was removed with the code it
described. Upstream's full docs live at
[DuarteSantos8/openGym](https://github.com/DuarteSantos8/openGym).

## Using the app

| Guide | Read it when |
|---|---|
| [FAQ](FAQ.md) | You have a quick question: cost, where your data goes, AI, the exercise media |
| [Modules](MODULES.md) | You want a leaner app (just training, or training and body), or wonder what switching a module off hides and keeps |
| [Phone app](MOBILE.md) | You want the Android APK, or the Wear OS watch app |
| [Wear OS watch](WEAR_OS.md) | You want openGym on a Galaxy Watch, Pixel Watch or another Wear OS watch, or you work on the watch app |
| [Watch sync protocol](WATCH_SYNC.md) | You work on how the Wear OS app keeps in step with the phone (outbox, acks, the end of a workout) |
| [Importing data](DATA_IMPORTS.md) | You're coming from FitNotes, Strong, Hevy or Apple Health, or sharing a plan with someone |
| [AI coach](AI_COACH.md) | You run the coach on the phone with your own provider key and want to know what it sees and can change |
| [Integrations](INTEGRATIONS.md) | You want Health Connect, your watch or scale, or a backup to WebDAV |
| [Backup to WebDAV](WEBDAV_BACKUP.md) | You want a daily copy in your own Nextcloud or WebDAV folder, and to restore it on a new phone |
| [Calendar feed](CALENDAR.md) | Your planned sessions (and finished workouts) should show up in Google or Outlook calendar |

## Working on the code

| Guide | Read it when |
|---|---|
| [Contributing](../CONTRIBUTING.md) | Before your first pull request: setup, guidelines, what CI checks |
| [Architecture](ARCHITECTURE.md) | You want the map: how the app, the Coach core and the watch fit together, with diagrams |
| [App stores and releases](APP_STORES.md) | You're shipping a release: the APK, Google Play and F-Droid |
| [scripts/](../scripts/README.md) | You want to know which build script does what |
| [CLAUDE.md](../CLAUDE.md) | The same project context in the form Claude Code sessions start from |
| [Roadmap](../ROADMAP.md) | You want to know what's planned and where your idea fits |
| [Changelog](../CHANGELOG.md) | You want to know what changed in a release |

Design notes for specific features, kept next to the code they describe:

| Note | Covers |
|---|---|
| [Set types](dev/SET_TYPES.md) | Drop sets and rest-pause: the set-row model and how totals are counted |
| [Workout views](dev/LIST_VIEW.md) | The cards, list and compact layouts of the workout screen |
| [Combine routines](dev/COMBINE_ROUTINES.md) | Spec for running more than one routine in a session |
| [Fatigue and sets](dev/FATIGUE_SETS_MODEL.md) | How hard sets feed the fatigue map and its recovery time per muscle |
| [Sister apps](dev/SISTER_APPS.md) | openNutrition and openRunning: the read-only link, activities (runs, matches) and the pairing contract |

## Still stuck?

Ask on the [Discord](https://discord.gg/e62jY6fwVb) or in
[Discussions](https://github.com/DuarteSantos8/openGym/discussions). If something in these docs was
wrong or missing, that's worth an issue too.
