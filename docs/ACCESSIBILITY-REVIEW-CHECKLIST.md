# Accessibility review checklist

Use this list when changing UI, interactions, translations, or preference content. Check each item in a browser where possible; record any exceptions in the pull request. This checklist is not a compliance certificate.

## Keyboard

- [ ] Complete every task using only the keyboard; Tab/Shift+Tab order is logical and there are no traps.
- [ ] Focus is clearly visible and not covered by sticky/overlaid content.
- [ ] Skip link works; buttons and native form controls work with their normal keys.
- [ ] Radio groups support arrow-key selection; disclosure summaries open/close with Enter and Space.
- [ ] Category arrow-key navigation is discoverable and does not interfere with typing or native controls.

## Visual and responsive

- [ ] Text and control contrast are checked for normal, hover, focus, selected, disabled, and error states.
- [ ] At 200% and 400% zoom, content remains available without unnecessary two-dimensional scrolling.
- [ ] Layout reflows at narrow mobile widths; no text or controls are clipped or overlapping.
- [ ] Interactive targets meet WCAG 2.2 target-size requirements or use an applicable spacing exception.
- [ ] Reduced-motion and forced-colors settings retain usable feedback and focus indicators.

## Semantics and assistive technology

- [ ] Inputs have accessible names; related controls have meaningful fieldset/legend grouping.
- [ ] Headings and landmarks are in a useful hierarchy; icon/color is not the only way to convey meaning.
- [ ] Dynamic success/error messages and comparison output are announced without moving focus unexpectedly.
- [ ] Test representative flows with a screen reader and at least one browser/screen-reader combination.
- [ ] Run an automated accessibility check and manually review its findings.

## Content, consent, and privacy

- [ ] Wording is clear, inclusive, nonjudgmental, and avoids implying a rating equals consent.
- [ ] Users can leave items unanswered, change their mind, and choose not to share.
- [ ] Sharing, local storage, exports, and clearing behavior are described accurately.
- [ ] Sensitive preference changes receive appropriate human content review; no diagnostic or therapeutic claims are added.

## Review notes

- Date / reviewer:
- Browser, device, assistive technology:
- Automated scan and findings:
- Manual checks and findings:
- Known issues / follow-up:
