(function () {
  'use strict';

  const currentHost = window.location.hostname.replace(/^www\./, '');

  function syncStateToMainWorld(disabled, theme) {
    window.postMessage(
      {
        source: 'CC_ADGUARD_ISOLATED',
        type: 'EXTENSION_STATE',
        disabled: Boolean(disabled),
        theme: theme || 'dark'
      },
      '*'
    );

    if (disabled) {
      document.documentElement.classList.add('xter-adguard-disabled');
    } else {
      document.documentElement.classList.remove('xter-adguard-disabled');
    }
  }

  chrome.storage.local.get({ disabledDomains: [], popupTheme: 'dark' }, (data) => {
    const isDisabled = (data.disabledDomains || []).includes(currentHost);
    syncStateToMainWorld(isDisabled, data.popupTheme);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.disabledDomains || changes.popupTheme)) {
      chrome.storage.local.get({ disabledDomains: [], popupTheme: 'dark' }, (data) => {
        const isDisabled = (data.disabledDomains || []).includes(currentHost);
        syncStateToMainWorld(isDisabled, data.popupTheme);
      });
    }
  });

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (event.data && event.data.source === 'CC_ADGUARD_MAIN' && event.data.type === 'BLOCKED_EVENT') {
      chrome.runtime.sendMessage({
        type: 'LOG_BLOCKED_AD',
        sourceHost: window.location.hostname,
        blockedUrl: event.data.blockedUrl,
        blockType: event.data.blockType
      });
    }
  });
})();
