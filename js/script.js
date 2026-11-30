const STORAGE_KEY = 'userPreferenceRatings_v2';
const SETTINGS_KEY = 'preferenceAppSettings_v1';
const DEFAULT_LOCALE = 'en';
const SUPPORTED_LOCALES = ['en', 'es', 'cs'];
const RATING_SCALE = { yes: 'yes', no: 'no', curious: 'maybe' };
const RATING_TO_CHAR = { yes: 'y', no: 'n', curious: 'm' };
const CHAR_TO_RATING = { y: 'yes', n: 'no', m: 'curious', '-': null };
const RATING_ROLES = ['give', 'receive'];
const ANATOMY_FEATURES = ['penis', 'testes', 'vulva', 'frontHole', 'anus'];

let preferences = [];
let userRatings = {};
let settings = {
    locale: DEFAULT_LOCALE,
    filterAnatomy: false,
    self: { name: '', anatomy: [] },
    partner: { name: '', anatomy: [] }
};
let messages = {};
let preferenceTranslations = {};

const $ = (selector) => document.querySelector(selector);
const preferencesList = $('#preferences-list');
const compareResults = $('#compare-results');

const FALLBACK_MESSAGES = {
    appTitle: 'Personal Preference Rating Tool', headerNote: 'Your answers describe your current interest. They are not consent to a specific situation.',
    exportCsv: 'Export to CSV', clearRatings: 'Clear All Ratings', copyShareLink: 'Copy share link', settingsTitle: 'Personalize & language',
    languageLabel: 'Language', localSettingsNote: 'Names and anatomy selections stay in this browser and are never added to share links.',
    yourProfile: 'Your profile', yourName: 'Your name', yourAnatomy: 'Anatomy features (optional)', partnerProfile: 'Partner profile', partnerName: "Partner's name", partnerAnatomy: 'Anatomy features (optional)',
    penis: 'Penis', testes: 'Testes', vulva: 'Vulva', frontHole: 'Front hole / vagina', anus: 'Anus',
    filterAnatomy: 'Only show questions that match these anatomy selections', ratingPrompt: 'Choose one for each question', yes: 'Yes', no: 'No', maybe: 'Maybe',
    compareTitle: 'Compare with a partner', compareHelp: 'Paste the share link (or the code after r=) that the other person copied. The comparison runs entirely in your browser; nothing is uploaded.',
    sharePlaceholder: 'Paste their share link here', partnerShareLabel: 'Partner share link', countMaybe: 'Count “Maybe” as a match', compareButton: 'Compare answers', loading: 'Loading preferences…',
    footerNote: 'Your answers describe preferences, not permission. Anyone can change their mind at any time.', giveQuestion: 'Would you like to initiate or offer this?', receiveQuestion: 'Would you like to receive or experience this?', other: 'Other',
    roleGive: 'Give / initiate', roleReceive: 'Receive / experience', you: 'You', partner: 'Partner', unanswered: 'Unanswered',
    noMatches: 'No shared answers were found with these ratings.', invalidShare: 'That share link or code does not match the current preference list.',
    copied: 'Share link copied.', copyFailed: 'Could not copy the link. Try copying it from the address bar.', saveFailed: 'Could not save your settings in this browser.', ratingsSaveFailed: 'Could not save ratings in this browser.',
    clearConfirm: 'Clear all saved ratings? This cannot be undone.', cleared: 'All ratings cleared.', exported: 'CSV exported.', noPreferences: 'No active preferences are available.',
    summaryMaybe: 'You both agree on {count} of {total} items (Yes or Maybe).', summaryYes: 'You both agree on {count} of {total} items (both Yes only).',
    csvPreference: 'Preference', csvQuestion: 'Question', csvAnswer: 'Answer',
    category_basics: 'Basics', category_bondage: 'Bondage', category_impact: 'Impact', category_sensation: 'Sensation',
    category_dynamics: 'Dynamics', category_psychological: 'Psychological', category_sex: 'Sex', category_touch: 'Touch',
    category_pain: 'Pain', category_language: 'Language', category_other: 'Other', category_toys_gear: 'Toys / gear'
};

function t(key, values = {}) {
    let text = messages[key] || FALLBACK_MESSAGES[key] || humanizeCategoryKey(key);
    for (const [name, value] of Object.entries(values)) {
        text = text.replaceAll(`{${name}}`, String(value));
    }
    return text;
}

// Turn an untranslated category key into a readable label rather than showing its raw ID.
function humanizeCategoryKey(key) {
    if (!key.startsWith('category_')) return key;
    return key.slice('category_'.length).replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

async function loadJson(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Could not load ${path} (${response.status}).`);
    return response.json();
}

async function loadLocale(locale) {
    const safeLocale = SUPPORTED_LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;
    let catalog;
    try {
        catalog = await loadJson(`./locales/${safeLocale}.json`);
    } catch (error) {
        if (safeLocale !== DEFAULT_LOCALE) return loadLocale(DEFAULT_LOCALE);
        throw error;
    }

    messages = { ...FALLBACK_MESSAGES, ...catalog };
    settings.locale = safeLocale;
    document.documentElement.lang = safeLocale;
    document.title = t('appTitle');

    document.querySelectorAll('[data-i18n]').forEach((element) => {
        element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
        element.placeholder = t(element.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
        element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
    });

    const languageSelect = $('#language-select');
    if (languageSelect && ![...languageSelect.options].some((option) => option.value === 'cs')) {
        languageSelect.add(new Option('Čeština', 'cs'));
    }

    try {
        preferenceTranslations = safeLocale === DEFAULT_LOCALE
            ? {}
            : await loadJson(`./locales/${safeLocale}-preferences.json`);
    } catch {
        preferenceTranslations = {};
    }
}

function loadSettings() {
    try {
        const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
        if (saved && typeof saved === 'object') {
            settings = {
                ...settings,
                ...saved,
                self: { ...settings.self, ...(saved.self || {}) },
                partner: { ...settings.partner, ...(saved.partner || {}) }
            };
        }
    } catch {
        // Missing or malformed optional settings should not prevent the app from loading.
    }

    settings.locale = SUPPORTED_LOCALES.includes(settings.locale) ? settings.locale : DEFAULT_LOCALE;
    for (const participant of ['self', 'partner']) {
        const selected = Array.isArray(settings[participant].anatomy) ? settings[participant].anatomy : [];
        settings[participant].anatomy = selected.filter((feature) => ANATOMY_FEATURES.includes(feature));
        settings[participant].name = String(settings[participant].name || '').slice(0, 40);
    }
    settings.filterAnatomy = Boolean(settings.filterAnatomy);
}

function saveSettings() {
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
        showMessage(t('saveFailed'), 'error');
    }
}

function loadUserRatings() {
    const url = new URL(window.location.href);
    const encoded = url.searchParams.get('r');
    if (encoded !== null && encoded.length === preferences.length * 2 && /^[ynm-]*$/.test(encoded)) {
        userRatings = decodeRatings(encoded);
        url.searchParams.delete('r');
        window.history.replaceState(null, '', url);
        saveUserRatings();
        return;
    }
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        userRatings = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
    } catch {
        userRatings = {};
    }
}

function saveUserRatings() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userRatings));
    } catch {
        showMessage(t('ratingsSaveFailed'), 'error');
    }
}

function displayPreference(preference) {
    const translated = preferenceTranslations[preference.id] || {};
    return { ...preference, name: translated.name || preference.name, description: translated.description || preference.description };
}

function matchesAnatomyRule(rule) {
    if (!settings.filterAnatomy || !rule) return true;
    const participant = settings[rule.participant];
    // An empty profile means unknown, not "has none"; leave those questions visible.
    if (!participant || participant.anatomy.length === 0) return true;

    const selected = new Set(participant.anatomy);
    const requiredAny = rule.anyOf || [];
    const requiredAll = rule.allOf || [];
    const excluded = rule.noneOf || [];
    return (!requiredAny.length || requiredAny.some((feature) => selected.has(feature)))
        && requiredAll.every((feature) => selected.has(feature))
        && !excluded.some((feature) => selected.has(feature));
}

function isRoleApplicable(preference, role) {
    const rule = preference.anatomyApplicability?.[role];
    if (!rule) return true;
    // A role can require one rule or several independent participant checks.
    return (Array.isArray(rule) ? rule : [rule]).every(matchesAnatomyRule);
}

function createRatingQuestion(preference, role) {
    const fieldset = document.createElement('fieldset');
    fieldset.className = 'rating-question';
    const legend = document.createElement('legend');
    legend.textContent = t(role === 'give' ? 'giveQuestion' : 'receiveQuestion');
    fieldset.appendChild(legend);

    const choices = document.createElement('div');
    choices.className = 'rating-choices';
    const savedValue = userRatings[preference.id]?.[role];
    Object.entries(RATING_SCALE).forEach(([value, labelKey]) => {
        const label = document.createElement('label');
        label.className = `rating-choice rating-choice-${value}`;
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `rating-${preference.id}-${role}`;
        input.value = value;
        input.dataset.preferenceId = preference.id;
        input.dataset.role = role;
        input.checked = savedValue === value;
        const text = document.createElement('span');
        text.textContent = t(labelKey);
        label.append(input, text);
        choices.appendChild(label);
    });
    fieldset.append(choices);
    return fieldset;
}

function categoryLabel(category) {
    const key = `category_${category.replaceAll(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
    return messages[key] || FALLBACK_MESSAGES[key] || category.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function createCategoryGroup(category, count) {
    const group = document.createElement('details');
    group.className = 'category-group';
    group.open = category === 'basics';
    const summary = document.createElement('summary');
    summary.className = 'category-summary';
    const title = document.createElement('h2');
    title.textContent = categoryLabel(category);
    const badge = document.createElement('span');
    badge.className = 'category-count';
    badge.textContent = String(count);
    summary.append(title, badge);
    group.appendChild(summary);
    const stack = document.createElement('div');
    stack.className = 'category-items';
    group.appendChild(stack);
    return { group, stack };
}

function renderPreferences() {
    preferencesList.replaceChildren();
    if (!preferences.length) {
        const empty = document.createElement('p');
        empty.className = 'loading';
        empty.textContent = t('noPreferences');
        preferencesList.appendChild(empty);
        return;
    }

    const groups = new Map();
    preferences.forEach((preference) => {
        const applicableRoles = RATING_ROLES.filter((role) => isRoleApplicable(preference, role));
        if (!applicableRoles.length) return;
        const category = preference.category || 'other';
        if (!groups.has(category)) groups.set(category, []);
        groups.get(category).push({ preference, applicableRoles });
    });

    const orderedGroups = [...groups.entries()].sort(([a], [b]) => a === 'basics' ? -1 : b === 'basics' ? 1 : 0);
    orderedGroups.forEach(([category, items]) => {
        const { group, stack } = createCategoryGroup(category, items.length);
        items.forEach(({ preference, applicableRoles }) => {
            const content = displayPreference(preference);
            const card = document.createElement('article');
            card.className = 'preference-card';
            const heading = document.createElement('h3');
            heading.textContent = content.name;
            card.appendChild(heading);
            if (content.description) {
                const description = document.createElement('p');
                description.className = 'preference-description';
                description.textContent = content.description;
                card.appendChild(description);
            }
            const questions = document.createElement('div');
            questions.className = 'question-stack';
            applicableRoles.forEach((role) => questions.appendChild(createRatingQuestion(preference, role)));
            card.appendChild(questions);
            stack.appendChild(card);
        });
        preferencesList.appendChild(group);
    });
}

function syncSettingsForm() {
    $('#language-select').value = settings.locale;
    $('#self-name').value = settings.self.name;
    $('#partner-name').value = settings.partner.name;
    $('#filter-anatomy').checked = settings.filterAnatomy;
    document.querySelectorAll('[data-profile] input[type="checkbox"]').forEach((input) => {
        input.checked = settings[input.dataset.profile].anatomy.includes(input.value);
    });
}

function wireSettings() {
    const compareInput = $('#compare-input');
    $('#language-select').addEventListener('change', async (event) => {
        settings.locale = event.target.value;
        saveSettings();
        await loadLocale(settings.locale);
        syncSettingsForm();
        renderPreferences();
        if (compareInput.value.trim()) compareWithPartner();
    });
    $('#self-name').addEventListener('input', (event) => {
        settings.self.name = event.target.value.slice(0, 40);
        saveSettings();
        if (compareInput.value.trim()) compareWithPartner();
    });
    $('#partner-name').addEventListener('input', (event) => {
        settings.partner.name = event.target.value.slice(0, 40);
        saveSettings();
        if (compareInput.value.trim()) compareWithPartner();
    });
    $('#filter-anatomy').addEventListener('change', (event) => {
        settings.filterAnatomy = event.target.checked;
        saveSettings();
        renderPreferences();
    });
    document.querySelectorAll('[data-profile] input[type="checkbox"]').forEach((input) => {
        input.addEventListener('change', () => {
            const profile = input.dataset.profile;
            const anatomy = new Set(settings[profile].anatomy);
            input.checked ? anatomy.add(input.value) : anatomy.delete(input.value);
            settings[profile].anatomy = [...anatomy];
            saveSettings();
            if (settings.filterAnatomy) renderPreferences();
        });
    });
}

async function shareChoices() {
    const code = preferences.map((preference) => {
        const ratings = userRatings[preference.id] || {};
        return `${RATING_TO_CHAR[ratings.give] || '-'}${RATING_TO_CHAR[ratings.receive] || '-'}`;
    }).join('');
    const url = new URL(window.location.href);
    url.searchParams.set('r', code);
    try {
        await navigator.clipboard.writeText(url.toString());
        showMessage(t('copied'), 'success');
    } catch {
        showMessage(t('copyFailed'), 'error');
    }
}

function parseSharedCode(text) {
    const value = (text || '').trim();
    if (!value) return null;
    let code = value;
    if (/^[ynm-]+$/i.test(value)) code = value.toLowerCase();
    else {
        try { code = new URL(value, window.location.href).searchParams.get('r') || ''; }
        catch { return null; }
    }
    return /^[ynm-]*$/.test(code) && code.length === preferences.length * 2 ? code : null;
}

function decodeRatings(code) {
    const ratings = {};
    preferences.forEach((preference, index) => {
        const entry = {};
        const give = CHAR_TO_RATING[code[index * 2]];
        const receive = CHAR_TO_RATING[code[index * 2 + 1]];
        if (give) entry.give = give;
        if (receive) entry.receive = receive;
        if (Object.keys(entry).length) ratings[preference.id] = entry;
    });
    return ratings;
}

function roleMatches(mine, theirs, allowMaybe) {
    if (!mine || !theirs || mine === 'no' || theirs === 'no') return false;
    return allowMaybe || (mine === 'yes' && theirs === 'yes');
}

function participantName(key) {
    return settings[key].name.trim() || t(key === 'self' ? 'you' : 'partner');
}

function compareWithPartner() {
    const code = parseSharedCode($('#compare-input').value);
    if (!code) {
        showMessage(t('invalidShare'), 'error');
        return;
    }
    const partnerRatings = decodeRatings(code);
    const allowMaybe = $('#compare-include-maybe').checked;
    const matches = [];
    preferences.forEach((preference) => {
        const mine = userRatings[preference.id] || {};
        const theirs = partnerRatings[preference.id] || {};
        const sharedRoles = RATING_ROLES.filter((role) => isRoleApplicable(preference, role) && roleMatches(mine[role], theirs[role], allowMaybe));
        if (sharedRoles.length) matches.push({ preference, sharedRoles, mine, theirs });
    });
    renderCompareResults(matches, allowMaybe);
}

function createRoleLine(role, mine, theirs) {
    const line = document.createElement('p');
    line.className = 'compare-role';
    const label = document.createElement('strong');
    label.textContent = `${t(role === 'give' ? 'roleGive' : 'roleReceive')}: `;
    line.appendChild(label);
    [
        { name: participantName('self'), value: mine },
        { name: participantName('partner'), value: theirs }
    ].forEach((person, index) => {
        if (index) {
            const separator = document.createElement('span');
            separator.className = 'compare-sep';
            separator.textContent = ' · ';
            line.appendChild(separator);
        }
        const chip = document.createElement('span');
        chip.className = `compare-chip compare-chip-${person.value || 'unanswered'}`;
        chip.textContent = `${person.name}: ${person.value ? t(RATING_SCALE[person.value]) : t('unanswered')}`;
        line.appendChild(chip);
    });
    return line;
}

function renderCompareResults(matches, allowMaybe) {
    compareResults.replaceChildren();
    const summary = document.createElement('p');
    summary.className = 'compare-summary';
    if (!matches.length) {
        summary.textContent = t('noMatches');
        compareResults.appendChild(summary);
        return;
    }
    summary.textContent = t(allowMaybe ? 'summaryMaybe' : 'summaryYes', { count: matches.length, total: preferences.length });
    compareResults.appendChild(summary);
    matches.forEach(({ preference, sharedRoles, mine, theirs }) => {
        const card = document.createElement('article');
        card.className = 'compare-match';
        const content = displayPreference(preference);
        const title = document.createElement('h3');
        title.textContent = content.name;
        card.appendChild(title);
        if (content.description) {
            const description = document.createElement('p');
            description.className = 'compare-description';
            description.textContent = content.description;
            card.appendChild(description);
        }
        sharedRoles.forEach((role) => card.appendChild(createRoleLine(role, mine[role], theirs[role])));
        compareResults.appendChild(card);
    });
}

function handleRatingChange(event) {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'radio') return;
    const { preferenceId, role } = input.dataset;
    if (!preferenceId || !RATING_ROLES.includes(role) || !Object.hasOwn(RATING_SCALE, input.value)) return;
    userRatings[preferenceId] ??= {};
    userRatings[preferenceId][role] = input.value;
    saveUserRatings();
}

function csvEscape(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function exportToCsv() {
    const rows = [[t('csvPreference'), t('csvQuestion'), t('csvAnswer')]];
    preferences.forEach((preference) => {
        const ratings = userRatings[preference.id] || {};
        rows.push([displayPreference(preference).name, t('giveQuestion'), ratings.give ? t(RATING_SCALE[ratings.give]) : t('unanswered')]);
        rows.push([displayPreference(preference).name, t('receiveQuestion'), ratings.receive ? t(RATING_SCALE[ratings.receive]) : t('unanswered')]);
    });
    const blob = new Blob([rows.map((row) => row.map(csvEscape).join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `preferences-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    showMessage(t('exported'), 'success');
}

function clearAllData() {
    if (!confirm(t('clearConfirm'))) return;
    userRatings = {};
    localStorage.removeItem(STORAGE_KEY);
    renderPreferences();
    showMessage(t('cleared'), 'success');
}

let messageTimer;
function showMessage(message, type) {
    const area = $('#app-messages');
    area.replaceChildren();
    const element = document.createElement('p');
    element.className = type;
    element.textContent = message;
    area.appendChild(element);
    window.clearTimeout(messageTimer);
    messageTimer = window.setTimeout(() => element.remove(), 4000);
}

async function initialize() {
    try {
        loadSettings();
        await loadLocale(settings.locale);
        preferences = await loadJson('./data/preferences.json');
        if (!Array.isArray(preferences)) throw new Error('The preference list must be a JSON array.');
        const anatomyRules = await loadJson('./data/anatomy-rules.json').catch(() => ({}));
        preferences = preferences.map((preference) => ({ ...preference, anatomyApplicability: anatomyRules[preference.id] || preference.anatomyApplicability }));
        loadUserRatings();
        syncSettingsForm();
        renderPreferences();
        wireSettings();
        $('#preferences-list').addEventListener('change', handleRatingChange);
        $('#export-csv-btn').addEventListener('click', exportToCsv);
        $('#clear-data-btn').addEventListener('click', clearAllData);
        $('#share-choices-btn').addEventListener('click', shareChoices);
        $('#compare-btn').addEventListener('click', compareWithPartner);
        $('#compare-input').addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                compareWithPartner();
            }
        });
    } catch (error) {
        showMessage(error.message, 'error');
        preferencesList.replaceChildren();
    }
}

document.addEventListener('DOMContentLoaded', initialize);
