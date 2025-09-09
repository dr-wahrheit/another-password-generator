export class PrivacyManager {
    constructor() {
        this.isPrivacyMode = window.__APG_PRIVACY__ || false;
        this.init();
    }

    init() {
        this.showBadge();
        this.setupToggle();
        this.setupPrivacyNotification();
        this.cleanUrlIfNeeded();
    }

    showBadge() {
        if (this.isPrivacyMode) {
            const badge = document.getElementById('privacy-badge');
            if (badge) badge.style.display = 'inline-flex';
        }
    }

    setupToggle() {
        const toggle = document.getElementById('toggle-privacy');
        if (!toggle) return;

        // Set initial state
        toggle.checked = this.isPrivacyMode;

        toggle.addEventListener('change', () => {
            const on = toggle.checked;
            try {
                localStorage.setItem('apg_privacy', on ? '1' : '0');
            } catch(e) {}
            
            // Show custom notification instead of confirm
            this.showPrivacyNotification();
        });
    }

    setupPrivacyNotification() {
        const notification = document.getElementById('privacy-notification');
        const reloadBtn = document.getElementById('privacy-reload-btn');
        const dismissBtn = document.getElementById('privacy-dismiss-btn');
        const deleteBtn = notification?.querySelector('.delete');

        if (!notification) return;

        // Reload button
        reloadBtn?.addEventListener('click', () => {
            location.reload();
        });

        // Dismiss button
        dismissBtn?.addEventListener('click', () => {
            this.hidePrivacyNotification();
        });

        // Delete button (X)
        deleteBtn?.addEventListener('click', () => {
            this.hidePrivacyNotification();
        });
    }

    showPrivacyNotification() {
        const notification = document.getElementById('privacy-notification');
        if (notification) {
            notification.classList.remove('is-invisible');
        }
    }

    hidePrivacyNotification() {
        const notification = document.getElementById('privacy-notification');
        if (notification) {
            notification.classList.add('is-invisible');
        }
    }

    cleanUrlIfNeeded() {
        if (this.isPrivacyMode && location.search) {
            history.replaceState({}, '', location.pathname);
        }
    }

    // Wrapper per URL state (da usare nell'app principale)
    writeUrlState(qs) {
        if (this.isPrivacyMode) return;
        history.replaceState({}, '', '?' + qs);
    }

    readUrlState() {
        if (this.isPrivacyMode) return {};
        const params = new URLSearchParams(location.search);
        const state = {};
        for (const [key, value] of params) {
            state[key] = value;
        }
        return state;
    }
}
