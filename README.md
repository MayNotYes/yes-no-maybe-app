# Personal Preference Rating Tool

A privacy-focused web application for rating personal preferences. Answers are saved in the browser; they are shared only when a user chooses to copy a share link or export a CSV file.

## Features

- **Private by default:** ratings and personalization settings stay in the browser
- **Three-choice rating:** Yes, No, or Maybe, for both giving and receiving
- **Compare answers:** compare ratings using a share link
- **CSV export:** download ratings for personal use
- **Responsive design:** works on desktop and mobile
- **Static hosting:** deployable with GitHub Pages; no build process required

## Rating choices

- **Yes** — interested
- **Maybe** — curious or unsure
- **No** — not interested

Answers describe current preferences, not consent. Anyone can change their mind at any time.

## Usage

1. Open the deployed site or run it locally using the instructions below.
2. Rate each preference for both giving/initiating and receiving/experiencing.
3. Answers are saved automatically in this browser.
4. Use **Copy share link** to share ratings, or paste another person's link into the comparison panel.
5. Export a CSV copy when needed.
6. Open **Personalize & language** to set participant names, optional anatomy filters, or the interface language.

## Technical details

- **Frontend:** HTML, CSS, and vanilla JavaScript
- **Data storage:** browser `localStorage`
- **Preference content:** `data/preferences.json`
- **Translations:** `locales/`
- **Hosting:** static site / GitHub Pages

## File structure

```text
index.html                  Main application page
css/style.css               Layout, responsive styles, rating colors
css/accessibility.css       Accessibility and keyboard UI foundations
js/script.js                App state, rendering, storage, comparison
js/accessibility.js         Keyboard helpers and live-region behavior
data/preferences.json       Preference prompts and category IDs
data/anatomy-rules.json     Optional per-role anatomy applicability
locales/                    Interface and preference translations
docs/                       Accessibility/content standards and review checklist
```

## Run locally

Serve the repository root with a local static HTTP server. Opening `index.html` directly may prevent `fetch()` from loading JSON files.

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Privacy and security

- No ratings or profile details are sent to a backend.
- Names and anatomy selections stay in local browser storage and are not included in share links.
- A share link contains the ratings encoded by the app; share it only with someone you trust.
- CSV exports are downloaded to the user's device.
- The app includes no analytics or third-party tracking scripts.

## Deploy to GitHub Pages

1. Push the repository to GitHub.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and the repository root (`/`).
4. Save; GitHub Pages will publish the static app at `https://maynotyes.github.io/yes-no-maybe-app/`.

## Localization

Interface strings are stored in `locales/<language>.json`. English (`en`), Spanish (`es`), and Czech (`cs`) are supported. Add a language catalog and include its code in `SUPPORTED_LOCALES` in `js/script.js`.

Preference translations live in `locales/<language>-preferences.json` and use the stable preference `id` as the key. Keep IDs and anatomy selectors language-neutral. Category labels use `category_<category_id>` keys in the interface catalogs.

## Anatomy filters

Filtering is optional and disabled by default. Per-role applicability is defined in `data/anatomy-rules.json`: `give` rules check the partner profile, while `receive` checks the user's profile. Rules support `anyOf`, `allOf`, and `noneOf` anatomy features. An empty profile is treated as unknown, so applicable questions remain visible.

## Customization and contributions

Add preferences to `data/preferences.json` with a unique, stable `id`, a display `name`, a `description`, and a category ID. Add translations under that ID and applicability rules only when their applicability depends on anatomy. Keep IDs stable because share links encode answers in the preference-list order.

## Accessibility and content standards

The project tracks accessibility and consent/content review work in [the standards plan](docs/ACCESSIBILITY-AND-CONTENT-STANDARDS.md) and [the review checklist](docs/ACCESSIBILITY-REVIEW-CHECKLIST.md). These are working guides, not claims of legal compliance, CSE accreditation, or psychotherapy. Human testing and professional review remain necessary.

## Search and sharing metadata

The GitHub Pages homepage includes a descriptive page title and summary, canonical URL, Open Graph and Twitter sharing metadata, and basic `WebApplication` structured data. `robots.txt` allows indexing and `sitemap.xml` points to the homepage.

## License

This project is released under the MIT License. See [LICENSE](LICENSE) for the full text. You may use, modify, and distribute the software under its terms.

## Disclaimer

This tool is for personal use and educational purposes. It does not replace communication, explicit consent, or safety planning.
