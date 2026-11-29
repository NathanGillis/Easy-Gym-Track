# Easy Gym Track

A simple workout tracker for programs you write yourself. Import a CSV, follow each day's workout set by set,
log reps and weight, rest with a countdown timer, and look back at your history on a calendar.

**Runs entirely on your device.** There's no account, no server and no sync. Your data never leaves your phone unless you export it.

## Use it

**Open the app:** https://nathangillis.github.io/Easy-Gym-Track/

Install it so it works offline and opens full-screen:
- **iPhone (Safari):** tap Share, then **Add to Home Screen**
- **Android (Chrome):** tap ⋮, then **Install app**

**Or download it:** grab `easy-gym-track.zip` from the [Releases](https://github.com/NathanGillis/Easy-Gym-Track/releases) page and host it yourself (see below).

## Features

- Import a program from CSV: exercise, day, sets, reps, weight, rest, superset, notes, and how many weeks it repeats
- Opens on today's workout for the current program week
- Set-by-set logging with notes, targets and your numbers from last time
- Supersets alternate exercises automatically; rest runs after each round
- Rest timer with countdown, beeps and vibration, plus ±15s and skip
- This-week summary and a monthly calendar of past workouts
- Export your workout history and program as CSV, and restore history from CSV
- Light and dark mode, lb or kg

## CSV format

One row per exercise. Only `day` and `exercise` are required.

| Column | What goes in it |
|---|---|
| `day` | `Mon`, `Tuesday`, or `1`–`7` (1 = Mon). Several days: `Mon/Thu` |
| `exercise` | Name of the lift |
| `sets` | Number of sets (default 1). `4x8` in reps also works |
| `reps` | Target, e.g. `8`, `6-8`, `AMRAP` |
| `weight` | Optional target, e.g. `135` or `bodyweight` |
| `rest` | Rest after each set: `90`, `90s`, `1:30`, `2m`. Blank = no timer |
| `superset` | Same letter on the same day = superset |
| `notes` | Cues shown during the set |
| `weeks` | How many weeks this exercise repeats |

```csv
day,exercise,sets,reps,weight,rest,superset,notes,weeks
Mon,Back squat,4,6-8,185,120,,"Brace hard, 1s pause at the bottom",8
Mon,Walking lunge,3,12,40,,A,12 per leg,8
Mon,Hanging knee raise,3,15,,60,A,No swinging,8
```

## Your data

Everything is saved in the app's storage on your phone. In the app, go to **Program → Your data** to:
- **Export workout history (CSV):** one row per logged set
- **Export program (CSV):** re-importable
- **Restore history from CSV:** for example, when moving to a new phone

Deleting the app from your home screen deletes its data, so export first.

## Project layout

```
app/                  The app: plain HTML/CSS/JS, no build step
  index.html
  sw.js               Offline cache (bump VERSION when you change the app)
  manifest.webmanifest
  icons/
.github/workflows/
  pages.yml           Deploys app/ to GitHub Pages on every push to main
  release.yml         Tag v* to attach easy-gym-track.zip to a Release
```

## Develop

```
cd app
python3 -m http.server 8000
```
Open http://localhost:8000. When you change `app/index.html`, bump `VERSION` in `app/sw.js` so installed copies update.

## Self-hosting

`app/` is a static site. Drop it on any HTTPS host, such as Netlify Drop or Cloudflare Pages.
HTTPS is required for installing the app and using it offline.
