# Accessibility, content, and safety standards plan

This is the project's working review plan for improving the preference tool. It is a design and quality checklist, **not a declaration of legal compliance, medical advice, sex-education accreditation, or psychotherapy**. Applicability of EU and national laws depends on how the service is offered; confirm current requirements with qualified counsel or accessibility specialists where needed.

## Standards and guidance to consult

- [W3C Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/): practical accessibility target for the web interface, aiming for Level AA.
- [ETSI EN 301 549](https://www.etsi.org/standards): European ICT accessibility standard. Check the current edition and its legal status against official EU publications before making compliance claims.
- [European Accessibility Act, Directive (EU) 2019/882](https://eur-lex.europa.eu/eli/dir/2019/882/oj): assess applicability to this service and its provider; do not assume the Act applies or does not apply without reviewing the facts and national implementation.
- [UNESCO International Technical Guidance on Sexuality Education](https://unesdoc.unesco.org/ark:/48223/pf0000260770) and [WHO Regional Office for Europe/BZgA Standards for Sexuality Education in Europe](https://www.bzga-whocc.de/en/publications/standards-in-sexuality-education/): reference principles for rights-based, inclusive, age-appropriate education. This app is a preference checklist, not a CSE curriculum.
- [BACP Ethical Framework](https://www.bacp.co.uk/events-and-resources/ethics-and-standards/ethical-framework-for-the-counselling-professions/) and [APA Ethics Code](https://www.apa.org/ethics/code): useful boundary references, not a substitute for professional advice. The app must not imply it provides counselling, diagnosis, or therapy.

## Working principles

1. **Autonomy and consent:** ratings express a current preference only. They are not permission, promises, or a substitute for specific, ongoing communication. A person may decline, pause, or change their mind at any time. A share link is optional and user-initiated.
2. **Voluntary, private use:** make clear that participation is optional; explain local storage, export, and share-link behavior in plain language. Avoid coercive prompts and avoid exposing private answers by default.
3. **Inclusive, non-stigmatizing language:** avoid assumptions about gender, bodies, orientation, relationship structure, ability, or experience. Let people skip profile details and anatomy filters.
4. **Non-clinical scope:** describe the app as a personal preference reflection/comparison tool. Do not diagnose, promise relationship outcomes, provide treatment, or present the checklist as a safety assessment.
5. **Content safety:** content involving high-risk activities should not be framed as instructions. Keep consent and safety context visible; have qualified reviewers assess sensitive content and any adult-use or age framing before expanding it.
6. **Accessibility by design:** prefer semantic HTML and browser-native controls; preserve keyboard operation, clear focus, screen-reader announcements, readable contrast, reflow, and usable touch targets.
7. **Privacy minimization:** do not add analytics or server-side collection of answers without a separate privacy and security review and clear informed notice.

## Implementation sequence and status

Statuses: **Done (code change; still needs hands-on verification)**, **In progress**, **Not started**. “Done” does not mean independently audited or compliant.

### Step 1 — WCAG 2.2 AA-oriented UI foundations
**Status: In progress — initial CSS improvements applied; visual/manual checks remain.**

- [x] Add an always-visible-on-focus skip link, visible focus styles, reduced-motion handling, and forced-colors fallbacks.
- [x] Improve minimum interaction target sizing and touch spacing for common controls.
- [x] Improve small-screen spacing and form/control readability without removing native keyboard behavior.
- [ ] Check contrast for every text/control state, including hover, focus, selected, disabled, and validation states.
- [ ] Manually test 200% and 400% zoom, narrow viewport reflow, keyboard-only use, and screen-reader output.
- [ ] Review the deployed GitHub Pages interface in a real browser; branch changes need a preview/deployment before visual inspection.

### Step 2 — Semantics, keyboard and assistive-technology verification
**Status: In progress.**

- [x] Use native `details`/`summary`, fieldsets, labels, buttons, checkboxes, and radios.
- [x] Add keyboard guidance and category-header arrow-key navigation.
- [ ] Verify all dynamic feedback and comparison results are announced once, helpfully, and without stealing focus.
- [ ] Test focus order, no keyboard traps, focus visibility/not obscured, radio arrows, disclosure toggling, and category navigation across browsers.
- [ ] Run an automated checker (for example axe) and record manual checks; automated scans alone are insufficient.

### Step 3 — Consent-first wording and inclusive content review
**Status: Not started.**

- [ ] Review every interface string and preference description for plain language, inclusivity, nonjudgmental wording, and age-appropriate framing.
- [ ] Keep preference, consent, agreement, and willingness clearly distinguished in UI and comparison summaries.
- [ ] Make skipping, leaving unanswered, and changing answers clearly acceptable.
- [ ] Ask qualified sexuality-education/safeguarding reviewers to review sensitive material before treating it as educational guidance.

### Step 4 — Privacy, safeguarding, and non-therapy boundaries
**Status: Not started.**

- [ ] Ensure disclosures about local storage, URL sharing, CSV exports, and clearing data match actual behavior.
- [ ] State plainly that the tool is not therapy, diagnosis, crisis support, or a replacement for communication or professional care.
- [ ] Decide with qualified reviewers whether regional support/referral links or adult-use messaging are appropriate; avoid generic or misleading emergency resources.
- [ ] Review data-handling and safeguarding implications before adding accounts, analytics, backend storage, or user-generated disclosures.

### Step 5 — Ongoing review and release checks
**Status: Not started.**

- [ ] Use `docs/ACCESSIBILITY-REVIEW-CHECKLIST.md` for feature and pull-request reviews.
- [ ] Re-run keyboard, contrast, zoom/reflow, responsive, and screen-reader checks after UI changes.
- [ ] Record issues and known limitations; do not describe the app as “WCAG compliant” without a scoped, documented audit.
- [ ] Re-check standards editions, EU/national legal applicability, and external guidance at release time.

## Review cadence

Review this plan when adding or changing preference content, sharing/storage behavior, localization, major UI components, or deployments. A human maintainer must initiate reviews; this document does not run or monitor itself. Mechanical checks can be automated later, but sensitive-content and usability reviews require people.
