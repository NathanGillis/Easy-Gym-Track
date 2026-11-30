# Easy Gym Track

A simple workout tracker for programs you write yourself. Import a CSV, follow each day's workout set by set,
log reps and weight, rest with a countdown timer, and look back at your history on a calendar.

**Runs entirely on your device.** There's no account, no server and no sync. Your data never leaves your phone unless you export it.

## Android app

The Android app is the same app packaged as a native APK. It runs fully offline: everything (fonts included) is bundled in the APK, and nothing is fetched from the internet. Extras on Android:
- Rest-timer notification with vibration when rest is over, even with the screen locked
- Screen stays on during a workout
- Hardware back button closes the rest timer or dialog, or steps back a screen
- Export uses the Android share sheet (save to Drive, Downloads, email…)
- Data is also saved to Android's app preferences, so the system can't clear it

**Install:** download `EasyGymTrack-<version>.apk` from the [Releases](https://github.com/NathanGillis/Easy-Gym-Track/releases) page on your phone and tap it (or copy it over from a computer). Allow "Install unknown apps" for your file manager when asked.

**Update:** when you open the app it checks GitHub for a newer release and asks if you want it. Tap **Update now** to open the APK in your browser, then tap the finished download and choose **Update**. Your data stays. You can also pick **Later** or **Skip this version**, check by hand in the **Settings** tab → **Check for updates**, or switch off the check on launch there. The update check is the only time the app goes online.
Or over USB with debugging on: `adb install -r dist/EasyGymTrack-<version>.apk`.

iOS isn't packaged. On iPhone, use the web version below.

### Build the APK (Windows)

One-time setup:
1. JDK 21 (for example Microsoft's OpenJDK zip) with `JAVA_HOME` set
2. Android command-line tools in `%LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest`, with `ANDROID_HOME` set, then:
   `sdkmanager --licenses` and `sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0"`
3. `npm install`
4. `npm run keystore`. This creates your signing key in `android/keystore/` and `android/keystore.properties`, both git-ignored. **Back these up.** Android only installs updates signed with the same key.

Build:
- `npm run apk:release` builds the signed APK into `dist/EasyGymTrack-<version>.apk`
- `npm run apk:debug` builds a debug APK into `android/app/build/outputs/apk/debug/`

`app/` is the only source. `npx cap sync` copies it into the Android project. For a new release, bump `version` in `package.json` and `versionCode`/`versionName` in `android/app/build.gradle`.

## Use it (web)

**Open the app:** https://nathangillis.github.io/Easy-Gym-Track/

Install it so it works offline and opens full-screen:
- **iPhone (Safari):** tap Share, then **Add to Home Screen**
- **Android (Chrome):** tap ⋮, then **Install app**

**Or download it:** grab `easy-gym-track.zip` from the [Releases](https://github.com/NathanGillis/Easy-Gym-Track/releases) page and host it yourself (see below).

## Features

- Import a program from CSV: exercise, day, sets, reps, weight, rest, superset, notes, and how many weeks it repeats
- Edit a program in the app: change, add, delete or reorder exercises for any day, rename a day's workout, or edit the whole program as CSV
- Run several programs at once: name each one and pick its start date when you import it; rename, change the start date, export or delete it later. Deleting a program keeps its workout history
- Today shows only programs that are running. Programs move to Archived when their last week ends, or when you end one early; restart any archived program from today
- History shows each day's logged workouts and the workouts that were planned (marked Planned or Missed). Log a missed workout from History, resume one you left, or add an exercise or cardio to any past day
- Leave a workout any time and resume from the same set later; the summary button shows every set and lets you jump to one
- Add a single exercise to a day's workout without changing the program, or quick-log cardio (treadmill, elliptical, stair climber, bike, rower) with a time; cardio is saved as done
- Programs tab has a full CSV template you can copy or save as a file
- Opens on today's workout for the current program week
- Set-by-set logging with notes, target reps and your previous weight (used as the starting weight)
- Plate calculator: plates per side for the weight you enter, with an adjustable bar/machine weight
- Progress bar with a block per exercise (superset partners side by side) that fills as you go
- Supersets alternate exercises automatically; rest runs after each round
- Rest timer with countdown, beeps and vibration, plus ±15s and skip
- This-week summary and a monthly calendar of past workouts
- Export your workout history and program as CSV, and restore history from CSV
- Drop sets: mark any set as a drop set, or set the last set as one from the CSV
- Light and dark mode (match phone, or force either), lb or kg
- Colour themes: 28 colours (Settings → Colour → Change), each tinting the app in light and dark mode
- Settings tab: appearance, colour, units, backup/restore, erase history and update check
- Workout options (⋯ next to Next): swap with the next exercise when a machine is busy, or flip which superset exercise goes first; saved for that workout
- Edit a logged workout from History to fix reps or weight

## CSV format

One row per exercise. Only `day` and `exercise` are required.

| Column | What goes in it |
|---|---|
| `day` | `Mon`, `Tuesday`, or `1`–`7` (1 = Mon). Several days: `Mon/Thu` |
| `workout` | Optional name for that day's workout, e.g. `Upper Body (Strength & Core Machines)`. Only needs to be on one row per day |
| `exercise` | Name of the lift |
| `sets` | Number of sets (default 1). `4x8` in reps also works |
| `reps` | Target, e.g. `8`, `6-8`, `30s`. To failure: `failure` (or `F`, `AMRAP`, `max`) |
| `weight` | Optional target, e.g. `135`. `bodyweight` or `BW` turns on the BW button for that exercise |
| `rest` | Rest after each set: `90`, `90s`, `1:30`, `2m`. Blank = no timer |
| `superset` | A number, e.g. `1`. Same number on the same day = superset. Each day's supersets show as A, B, C… in order |
| `notes` | Cues shown during the set |
| `weeks` | How many weeks this exercise repeats |
| `bar` | Optional base weight of the bar or machine for the plate calculator (default 45 lb / 20 kg) |
| `plates` | `yes` to open the plate calculator for this exercise by default (your toggle in the app is remembered per exercise and wins) |
| `dropset` | `yes` makes the last set a drop set |

```csv
day,workout,exercise,sets,reps,weight,rest,superset,notes,weeks
Mon,Lower Body (Squat & Hinge),Back squat,4,6-8,185,120,,"Brace hard, 1s pause at the bottom",8
Mon,,Walking lunge,3,12,40,,1,12 per leg,8
Mon,,Hanging knee raise,3,15,,60,1,No swinging,8
```

## Your data

Everything is saved in the app's storage on your phone. In the app, go to **Programs → Your data** to:
- **Export workout history (CSV):** one row per logged set
- **Export a program (CSV):** from that program's card, re-importable
- **Restore history from CSV:** for example, when moving to a new phone

Deleting the app from your home screen deletes its data, so export first.

## Project layout

```
app/                  The app: plain HTML/CSS/JS, no build step
  index.html          Includes a small native adapter used only inside the Android app
  sw.js               Offline cache for the web version (bump VERSION when you change the app)
  manifest.webmanifest
  icons/
  fonts/              Barlow + Barlow Condensed (SIL OFL), bundled for offline use
android/              Capacitor Android project (generated, then customised: icons, permissions, signing)
capacitor.config.json
scripts/              make-keystore.ps1, copy-apk.js
.github/workflows/
  pages.yml           Deploys app/ to GitHub Pages on every push to main
  release.yml         Tag v* to attach easy-gym-track.zip to a Release
```

## Develop

```
cd app
python3 -m http.server 8000
```
Open http://localhost:8000. When you change `app/index.html`, bump `VERSION` in `app/sw.js` so installed copies update. For a release, also bump `APP_VERSION` in `app/index.html`, `version` in `package.json`, and `versionCode`/`versionName` in `android/app/build.gradle`.

## Self-hosting

`app/` is a static site. Drop it on any HTTPS host, such as Netlify Drop or Cloudflare Pages.
HTTPS is required for installing the app and using it offline.
