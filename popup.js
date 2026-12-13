document.addEventListener('DOMContentLoaded', () => {
  const currentHostEl = document.getElementById('currentHost');
  const siteStatusTextEl = document.getElementById('siteStatusText');
  const siteToggleSwitch = document.getElementById('siteToggleSwitch');
  const webDarkToggleSwitch = document.getElementById('webDarkToggleSwitch');
  const webDarkStatusTextEl = document.getElementById('webDarkStatusText');
  const tabBlockedCountEl = document.getElementById('tabBlockedCount');
  const totalBlockedCountEl = document.getElementById('totalBlockedCount');
  const toggleDetailsBtn = document.getElementById('toggleDetailsBtn');
  const clearLogsBtn = document.getElementById('clearLogsBtn');
  const detailsWrapper = document.getElementById('detailsWrapper');
  const blockedListEl = document.getElementById('blockedList');
  const filterBtns = document.querySelectorAll('.tab-btn');
  const githubBtn = document.getElementById('githubBtn');
  const facebookBtn = document.getElementById('facebookBtn');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const sunIcon = document.getElementById('sunIcon');
  const moonIcon = document.getElementById('moonIcon');

  let activeTabId = null;
  let cleanHostname = '';
  let allLogs = [];
  let currentFilter = 'tab';
  let isExpanded = false;
  let currentTheme = 'dark';

  // Giao diện Sáng / Tối của riêng Extension Popup (độc lập với Web Dark Mode)
  function applyPopupTheme(theme) {
    currentTheme = theme;
    if (theme === 'light') {
      document.body.classList.add('light-mode');
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'block';
      themeToggleBtn.title = 'Popup đang ở chế độ Sáng (Nhấn để chuyển Tối)';
    } else {
      document.body.classList.remove('light-mode');
      sunIcon.style.display = 'block';
      moonIcon.style.display = 'none';
      themeToggleBtn.title = 'Popup đang ở chế độ Tối (Nhấn để chuyển Sáng)';
    }
  }

  chrome.storage.local.get({ popupTheme: 'dark' }, (data) => {
    applyPopupTheme(data.popupTheme || 'dark');
  });

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyPopupTheme(nextTheme);
      chrome.storage.local.set({ popupTheme: nextTheme });
    });
  }

  if (facebookBtn) {
    facebookBtn.addEventListener('click', (e) => {
      e.preventDefault();
      chrome.tabs.create({ url: 'https://www.facebook.com/richardisme.us/' });
    });
  }

  if (githubBtn) {
    githubBtn.addEventListener('click', (e) => {
      e.preventDefault();
      chrome.tabs.create({ url: 'https://github.com/xTer-Inc' });
    });
  }

  function updateSwitchUI(isEnabled) {
    siteToggleSwitch.checked = isEnabled;
    if (isEnabled) {
      siteStatusTextEl.textContent = 'Đang bật bảo vệ trên trang này';
      siteStatusTextEl.classList.remove('off');
    } else {
      siteStatusTextEl.textContent = 'Đã tạm tắt trên trang này';
      siteStatusTextEl.classList.add('off');
    }
  }

  function updateWebDarkUI(isWebDark) {
    webDarkToggleSwitch.checked = isWebDark;
    if (isWebDark) {
      webDarkStatusTextEl.textContent = 'Đã bật chế độ Tối cho trang web này';
      webDarkStatusTextEl.classList.add('active');
    } else {
      webDarkStatusTextEl.textContent = 'Đang dùng giao diện gốc của web';
      webDarkStatusTextEl.classList.remove('active');
    }
  }

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs[0];
    if (activeTab) {
      activeTabId = activeTab.id;
      try {
        const url = new URL(activeTab.url);
        if (url.protocol === 'http:' || url.protocol === 'https:') {
          cleanHostname = url.hostname.replace(/^www\./, '');
          currentHostEl.textContent = cleanHostname;
        } else {
          currentHostEl.textContent = 'Trang hệ thống trình duyệt';
          siteToggleSwitch.disabled = true;
          webDarkToggleSwitch.disabled = true;
          siteStatusTextEl.textContent = 'Không áp dụng trên trang hệ thống';
        }
      } catch (e) {
        currentHostEl.textContent = 'Trang hệ thống';
        siteToggleSwitch.disabled = true;
        webDarkToggleSwitch.disabled = true;
      }
    }

    chrome.storage.local.get({ blockedLogs: [], disabledDomains: [], darkModeDomains: [] }, (data) => {
      allLogs = data.blockedLogs || [];
      const disabledDomains = data.disabledDomains || [];
      const darkModeDomains = data.darkModeDomains || [];

      if (cleanHostname) {
        updateSwitchUI(!disabledDomains.includes(cleanHostname));
        updateWebDarkUI(darkModeDomains.includes(cleanHostname));
      }

      const tabLogs = allLogs.filter(item => item.tabId === activeTabId);
      tabBlockedCountEl.textContent = tabLogs.length;
      totalBlockedCountEl.textContent = allLogs.length;

      if (isExpanded) {
        renderList();
      }
    });
  });

  // Sự kiện gạt Bật/Tắt chặn quảng cáo cho trang web hiện tại
  siteToggleSwitch.addEventListener('change', () => {
    if (!cleanHostname) return;
    const isEnabled = siteToggleSwitch.checked;

    chrome.storage.local.get({ disabledDomains: [] }, (data) => {
      let disabledDomains = data.disabledDomains || [];

      if (isEnabled) {
        disabledDomains = disabledDomains.filter(d => d !== cleanHostname);
      } else {
        if (!disabledDomains.includes(cleanHostname)) {
          disabledDomains.push(cleanHostname);
        }
      }

      chrome.storage.local.set({ disabledDomains }, () => {
        updateSwitchUI(isEnabled);
        if (activeTabId) {
          chrome.action.setBadgeText({
            tabId: activeTabId,
            text: isEnabled ? '' : 'OFF'
          });
          chrome.action.setBadgeBackgroundColor({
            tabId: activeTabId,
            color: isEnabled ? '#16a34a' : '#64748b'
          });
          chrome.tabs.reload(activeTabId);
        }
      });
    });
  });

  // Sự kiện gạt Bật/Tắt chế độ tối cho trang web hiện tại (áp dụng tức thì không cần reload)
  webDarkToggleSwitch.addEventListener('change', () => {
    if (!cleanHostname) return;
    const isWebDark = webDarkToggleSwitch.checked;

    chrome.storage.local.get({ darkModeDomains: [] }, (data) => {
      let darkModeDomains = data.darkModeDomains || [];

      if (isWebDark) {
        if (!darkModeDomains.includes(cleanHostname)) {
          darkModeDomains.push(cleanHostname);
        }
      } else {
        darkModeDomains = darkModeDomains.filter(d => d !== cleanHostname);
      }

      chrome.storage.local.set({ darkModeDomains }, () => {
        updateWebDarkUI(isWebDark);
      });
    });
  });

  function formatTime(ts) {
    const d = new Date(ts);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function renderList() {
    const items = currentFilter === 'tab'
      ? allLogs.filter(item => item.tabId === activeTabId)
      : allLogs;

    if (items.length === 0) {
      blockedListEl.innerHTML = `<div class="empty-msg">Chưa có quảng cáo nào bị chặn trong mục này.</div>`;
      return;
    }

    blockedListEl.innerHTML = items.map(item => `
      <div class="log-item">
        <div class="log-top">
          <span class="log-badge">${escapeHtml(item.type)}</span>
          <span class="log-time">${formatTime(item.timestamp)}</span>
        </div>
        <div class="log-url">${escapeHtml(item.blockedUrl)}</div>
        <div class="log-source">Nguồn: ${escapeHtml(item.sourceHost)}</div>
      </div>
    `).join('');
  }

  toggleDetailsBtn.addEventListener('click', () => {
    isExpanded = !isExpanded;
    if (isExpanded) {
      detailsWrapper.classList.add('open');
      toggleDetailsBtn.textContent = '▲ Thu gọn danh sách';
      renderList();
    } else {
      detailsWrapper.classList.remove('open');
      toggleDetailsBtn.textContent = '▼ Xem danh sách đã chặn';
    }
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderList();
    });
  });

  clearLogsBtn.addEventListener('click', () => {
    chrome.storage.local.set({ blockedLogs: [] }, () => {
      allLogs = [];
      tabBlockedCountEl.textContent = '0';
      totalBlockedCountEl.textContent = '0';
      if (activeTabId && siteToggleSwitch.checked) {
        chrome.action.setBadgeText({ tabId: activeTabId, text: '' });
      }
      renderList();
    });
  });
});
