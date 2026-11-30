/* Preserve standard browser keyboard behavior and add quick movement between categories. */
(() => {
    const main = document.querySelector('#main-content');
    const list = document.querySelector('#preferences-list');
    const messages = document.querySelector('#app-messages');
    if (!main || !list) return;

    const categories = () => [...list.querySelectorAll('.category-group > summary')];

    // Native details/summary supports Enter and Space; arrows navigate the category headers.
    list.addEventListener('keydown', (event) => {
        const summary = event.target.closest('.category-group > summary');
        if (!summary || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        const items = categories();
        const index = items.indexOf(summary);
        if (index < 0 || !items.length) return;

        let nextIndex = index;
        if (event.key === 'ArrowDown') nextIndex = (index + 1) % items.length;
        if (event.key === 'ArrowUp') nextIndex = (index - 1 + items.length) % items.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = items.length - 1;
        event.preventDefault();
        items[nextIndex].focus();
    });

    // Make refreshed feedback an appropriate live announcement without moving focus.
    if (messages) {
        const observer = new MutationObserver(() => {
            const message = messages.firstElementChild;
            if (!message) return;
            messages.setAttribute('role', message.classList.contains('error') ? 'alert' : 'status');
            messages.setAttribute('aria-live', message.classList.contains('error') ? 'assertive' : 'polite');
        });
        observer.observe(messages, { childList: true, subtree: true });
    }

    // Results are announced as a concise summary; individual matches remain browseable.
    const results = document.querySelector('#compare-results');
    if (results) results.setAttribute('aria-relevant', 'additions text');

    // The preference list is populated asynchronously by the main application.
    const markReady = () => {
        if (list.querySelector('.category-group')) list.setAttribute('aria-busy', 'false');
    };
    new MutationObserver(markReady).observe(list, { childList: true, subtree: true });
    markReady();

    // Native radio groups provide Tab entry and arrow-key selection; native checkboxes,
    // buttons, selects, and disclosure summaries likewise retain their standard keys.
    // This note is intentionally screen-reader-only so keyboard behavior is discoverable.
    const help = document.createElement('p');
    help.className = 'visually-hidden';
    help.id = 'keyboard-help';
    help.textContent = 'Keyboard: use Tab and Shift+Tab to move between controls. Within a rating group, use the arrow keys to choose an answer. In the preference list, use Up and Down arrows to move between categories, Home and End to jump to the first or last category, and Enter or Space to open or close a category.';
    list.setAttribute('aria-describedby', 'keyboard-help');
    main.append(help);
})();
