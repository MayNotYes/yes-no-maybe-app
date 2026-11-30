# Personal Preference Rating Tool

A privacy-focused static web app for rating personal preferences. Answers remain in the browser unless a user chooses to copy a share link or export a CSV.

## Run locally

Serve the repository root with any static HTTP server (opening `index.html` directly may prevent `fetch()` from loading JSON files):

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Localization

Interface strings live in `locales/en.json` and `locales/es.json`. Add another locale by creating a catalog with the same keys and adding its language option to `index.html`. Missing catalog strings fall back to English. Optional preference translations go in `locales/<locale>-preferences.json`, keyed by the stable preference `id`; untranslated names and descriptions fall back to `data/preferences.json`.

## Personal settings and anatomy filters

Names and anatomy selections are stored locally in the browser. They are not embedded in share links. Filtering is opt-in. The rules in `data/anatomy-rules.json` apply to specific rating roles: `give` checks the partner profile and `receive` checks the user's profile. Questions without a rule stay visible. A profile with no selected anatomy features is treated as unknown, so its questions are not hidden. Add rules only when their applicability is clear; hidden questions keep their saved answers.

The preference list uses stable IDs and its original order when encoding ratings in share links. Keep the order consistent between deployments when sharing codes between app versions.
