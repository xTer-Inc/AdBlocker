(function () {
  'use strict';

  let isExtensionDisabledForSite = false;
  let currentTheme = 'dark';

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (event.data && event.data.source === 'CC_ADGUARD_ISOLATED' && event.data.type === 'EXTENSION_STATE') {
      isExtensionDisabledForSite = Boolean(event.data.disabled);
      if (event.data.theme) {
        currentTheme = event.data.theme;
      }
    }
  });

  const currentHostname = window.location.hostname.toLowerCase();
  const isYouTube = currentHostname === 'youtube.com' || currentHostname.endsWith('.youtube.com');
  const SESSION_KEY = 'cc_guard_allow_' + currentHostname;

  // =========================================================================
  // LỚP NGỤY TRANG TÀNG HÌNH: CHE GIẤU TOÀN BỘ HÀM HỆ THỐNG ĐÃ CAN THIỆP
  // =========================================================================
  const nativeFnMap = new WeakMap();
  const origFnToString = Function.prototype.toString;

  function cloakNativeFunction(fn, name) {
    if (typeof fn === 'function') {
      nativeFnMap.set(fn, `function ${name || fn.name || ''}() { [native code] }`);
    }
    return fn;
  }

  const cloakedToString = function toString() {
    if (nativeFnMap.has(this)) {
      return nativeFnMap.get(this);
    }
    return origFnToString.call(this);
  };
  cloakNativeFunction(cloakedToString, 'toString');
  Function.prototype.toString = cloakedToString;

  const TRUSTED_APP_HOSTS = [
    'facebook.com', 'messenger.com', 'google.com', 'meet.google.com',
    'accounts.google.com', 'github.com', 'microsoft.com', 'live.com',
    'zalo.me', 'discord.com', 'telegram.org'
  ];

  function isTrustedAppContext() {
    return TRUSTED_APP_HOSTS.some(
      (d) => currentHostname === d || currentHostname.endsWith('.' + d)
    );
  }

  const SAFE_DOMAINS = [
    currentHostname, 'facebook.com', 'messenger.com', 'fbcdn.net', 'fbsbx.com',
    'google.com', 'youtube.com', 'youtu.be', 'googlevideo.com', 'github.com',
    'microsoft.com', 'live.com', 'apple.com', 'discord.gg', 'discord.com',
    't.me', 'telegram.org', 'zalo.me', 'wikipedia.org', 'reddit.com', 'x.com', 'twitter.com',
    'gravatar.com', 'googleusercontent.com', 'cloudflare.com', 'jsdelivr.net', 'unpkg.com'
  ];

  // Danh sách nhận diện quảng cáo, nhà cái, popunder, redirect siêu cấp
  const AD_PATTERNS = [
    'mplmncb', 'go88', 'sunwin', 'xoilac', 'mm88', 'xx88', 'mb66', 'hi88', 'shbet',
    'jun88', 'new88', 'f8bet', '789bet', 'bk8', 'w88', 'm88', 'fb88', 'vn88', '188bet',
    'gk88', '789club', '789-club', 'fun88', 'kubet', 'ku11', 'taixiu', 'nhacai', 'cado',
    'bet88', 'bet365', '1xbet', 'dafabet', 'k8cc', 'qh88', 'mu88', 'ee88', 'i9bet',
    'okvip', 'bong88', 'saba', 'cmd368', 'lode', 'xoso', 'slot', 'banca', 'nohu', 'daga',
    'popunder', 'popup', 'redirect', 'truyentv.link', 'clickadu', 'hilltopads',
    'doubleclick', 'googlesyndication', 'adnxs', 'taboola', 'outbrain', 'criteo',
    'mgid', 'exoclick', 'propellerads', 'popads', 'adsterra', 'monetag', 'popcash',
    'adsco.re', 'acscdn', 'onclkds', 'trafficjunky', 'juicyads', 'admaven', 'richads',
    'pushground', 'evadav', 'galaksion', 'clickaine', 'ezmob', 'tsyndicate', 'realsrv',
    'stripchat', 'chaturbate', 'livejasmin', 'bongacams', 'cam4'
  ];

  const originalWindowOpen = window.open;
  const originalAnchorClick = HTMLAnchorElement.prototype.click;

  function reportBlockedToPopup(url, blockType) {
    if (isExtensionDisabledForSite) return;
    window.postMessage(
      {
        source: 'CC_ADGUARD_MAIN',
        type: 'BLOCKED_EVENT',
        blockedUrl: url || 'about:blank (Popunder ẩn)',
        blockType: blockType
      },
      '*'
    );
  }

  function isSafeUrl(urlStr) {
    try {
      if (!urlStr) return true;
      const trimmed = urlStr.trim();
      if (
        trimmed === '' ||
        trimmed === '#' ||
        trimmed.startsWith('#') ||
        trimmed.startsWith('javascript:') ||
        trimmed.startsWith('mailto:') ||
        trimmed.startsWith('tel:') ||
        trimmed.startsWith('blob:') ||
        trimmed.startsWith('data:')
      ) {
        return true;
      }

      const parsed = new URL(trimmed, window.location.origin);
      const host = parsed.hostname.toLowerCase();
      const currentBase = currentHostname.replace(/^www\./, '');
      if (host === currentBase || host.endsWith('.' + currentBase)) {
        return true;
      }
      return SAFE_DOMAINS.some((d) => host === d || host.endsWith('.' + d));
    } catch (e) {
      return true;
    }
  }

  // Chỉ chặn khi URL thực sự nằm ngoài danh sách an toàn VÀ khớp mẫu quảng cáo/cá độ
  function isSuspiciousOrAd(urlStr) {
    if (!urlStr) return false;
    if (isSafeUrl(urlStr)) return false;

    const lower = urlStr.toLowerCase();
    return AD_PATTERNS.some((kw) => lower.includes(kw));
  }

  // Nhận diện các thành phần giao diện người dùng (Avatar, Menu hồ sơ, Dropdown, Header, Navbar)
  // Fix dứt điểm lỗi bấm vào logo hồ sơ không hiện menu
  function isLegitimateUIControl(el) {
    if (!el || el.nodeType !== 1) return false;
    const uiSelector = [
      'header', 'nav', '[role="menu"]', '[role="menubar"]', '[role="menuitem"]',
      '[role="button"]', '[aria-haspopup]', '[aria-expanded]', '[data-toggle]',
      '[data-bs-toggle]', '.dropdown', '.dropdown-toggle', '.dropdown-menu',
      '.user-menu', '.user-profile', '.user-avatar', '.profile-menu', '.account-menu',
      '.avatar', '.navbar', '.header-user', '.member-menu', '#user-menu', '#profile-menu'
    ].join(', ');

    if (el.closest(uiSelector)) return true;

    const anchor = el.closest('a');
    if (anchor) {
      const href = (anchor.getAttribute('href') || '').trim();
      if (!href || href === '#' || href.startsWith('#') || href.startsWith('javascript:')) {
        return true;
      }
      if (isSafeUrl(href)) {
        return true;
      }
    }
    return false;
  }

  function isSessionAllowed() {
    return sessionStorage.getItem(SESSION_KEY) === 'true';
  }

  let toastTimeout = null;
  function showCocCocToast(targetUrl, onAllowCallback) {
    if (isSessionAllowed()) {
      onAllowCallback();
      return;
    }

    const oldToast = document.getElementById('cc-adguard-toast');
    if (oldToast) oldToast.remove();
    if (toastTimeout) clearTimeout(toastTimeout);

    const toast = document.createElement('div');
    toast.id = 'cc-adguard-toast';
    if (currentTheme === 'light') {
      toast.classList.add('cc-theme-light');
    } else {
      toast.classList.add('cc-theme-dark');
    }

    toast.innerHTML = `
      <div class="cc-toast-header">
        <span>🛡️ Đã chặn chuyển hướng quảng cáo</span>
      </div>
      <div class="cc-toast-url" title="${targetUrl}">${targetUrl}</div>
      <div class="cc-toast-actions">
        <button type="button" class="cc-btn cc-btn-block" id="cc-guard-deny">Chặn (8s)</button>
        <button type="button" class="cc-btn cc-btn-allow" id="cc-guard-allow">Cho phép trên trang này</button>
      </div>
    `;

    (document.body || document.documentElement).appendChild(toast);

    const denyBtn = toast.querySelector('#cc-guard-deny');
    const allowBtn = toast.querySelector('#cc-guard-allow');

    let secondsLeft = 8;
    const countdownInterval = setInterval(() => {
      secondsLeft--;
      if (denyBtn && secondsLeft > 0) {
        denyBtn.textContent = `Chặn (${secondsLeft}s)`;
      }
    }, 1000);

    function closeToast() {
      clearInterval(countdownInterval);
      clearTimeout(toastTimeout);
      if (toast.parentNode) toast.remove();
    }

    toastTimeout = setTimeout(closeToast, 8000);

    denyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeToast();
    });

    allowBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sessionStorage.setItem(SESSION_KEY, 'true');
      closeToast();
      onAllowCallback();
    });
  }

  // =========================================================================
  // PHẦN 1: STEALTH ANTI-ADBLOCK BYPASS ĐA TẦNG (CHỐNG PHÁT HIỆN TUYỆT ĐỐI)
  // =========================================================================
  function initStealthAntiAdBlockBypass() {
    if (isExtensionDisabledForSite || isYouTube) return;

    try {
      if (!window.adsbygoogle) {
        const fakeAdsByGoogle = [];
        fakeAdsByGoogle.loaded = true;
        fakeAdsByGoogle.push = cloakNativeFunction(function () {
          return 0;
        }, 'push');
        Object.defineProperty(window, 'adsbygoogle', {
          get: () => fakeAdsByGoogle,
          set: () => {},
          configurable: true
        });
      }

      if (!window.googletag) {
        const fakeSlot = {
          addService: () => fakeSlot,
          setTargeting: () => fakeSlot,
          setCollapseEmptyDiv: () => fakeSlot,
          defineSizeMapping: () => fakeSlot
        };
        const fakePubAds = {
          enableSingleRequest: () => {},
          collapseEmptyDivs: () => {},
          setTargeting: () => fakePubAds,
          refresh: () => {},
          addEventListener: () => {}
        };
        window.googletag = {
          cmd: { push: (fn) => { try { if (typeof fn === 'function') fn(); } catch (e) {} } },
          apiReady: true,
          pubadsReady: true,
          defineSlot: () => fakeSlot,
          defineOutOfPageSlot: () => fakeSlot,
          pubads: () => fakePubAds,
          enableServices: () => {},
          display: () => {}
        };
      }

      const trueFlags = ['canRunAds', 'isAdEnabled', 'adsLoaded', '__google_ad_urls'];
      const falseFlags = [
        'isAdBlockActive', 'adblockEnabled', 'hasAdblock', 'isAdblock',
        'adBlockDetected', 'blockAdBlock', 'fuckAdBlock', 'sniffAdBlock',
        'adblock', 'noAdBlock'
      ];

      trueFlags.forEach((flag) => {
        try {
          Object.defineProperty(window, flag, { get: () => true, set: () => {}, configurable: true });
        } catch (e) {}
      });

      falseFlags.forEach((flag) => {
        try {
          Object.defineProperty(window, flag, { get: () => false, set: () => {}, configurable: true });
        } catch (e) {}
      });
    } catch (e) {}

    const baitClasses = [
      'adsbox', 'ad-banner', 'ad-placeholder', 'pub_300x250', 'pub_300x250m',
      'pub_728x90', 'text-ad', 'textAd', 'text_ad', 'ad-slot', 'ad-wrapper', 'adsbygoogle'
    ];

    function isBaitElement(el) {
      if (!el || el.nodeType !== 1) return false;
      if (el.classList && baitClasses.some((cls) => el.classList.contains(cls))) return true;
      const id = (el.id || '').toLowerCase();
      return id === 'ad-banner' || id === 'adsbox' || id === 'google_ads_frame1';
    }

    const origOffsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
    const origOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
    const origClientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight');
    const origClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');

    if (origOffsetHeight && origOffsetHeight.get) {
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
        configurable: true,
        get: cloakNativeFunction(function () {
          if (!isExtensionDisabledForSite && isBaitElement(this)) return 250;
          return origOffsetHeight.get.call(this);
        }, 'get offsetHeight')
      });
    }

    if (origOffsetWidth && origOffsetWidth.get) {
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        get: cloakNativeFunction(function () {
          if (!isExtensionDisabledForSite && isBaitElement(this)) return 300;
          return origOffsetWidth.get.call(this);
        }, 'get offsetWidth')
      });
    }

    if (origClientHeight && origClientHeight.get) {
      Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
        configurable: true,
        get: cloakNativeFunction(function () {
          if (!isExtensionDisabledForSite && isBaitElement(this)) return 250;
          return origClientHeight.get.call(this);
        }, 'get clientHeight')
      });
    }

    if (origClientWidth && origClientWidth.get) {
      Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
        configurable: true,
        get: cloakNativeFunction(function () {
          if (!isExtensionDisabledForSite && isBaitElement(this)) return 300;
          return origClientWidth.get.call(this);
        }, 'get clientWidth')
      });
    }

    const origGetBoundingClientRect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = cloakNativeFunction(function () {
      if (!isExtensionDisabledForSite && isBaitElement(this)) {
        return {
          x: 10, y: 10, top: 10, left: 10,
          width: 300, height: 250, right: 310, bottom: 260,
          toJSON: () => ({})
        };
      }
      return origGetBoundingClientRect.apply(this, arguments);
    }, 'getBoundingClientRect');

    const origGetComputedStyle = window.getComputedStyle;
    window.getComputedStyle = cloakNativeFunction(function (el, pseudo) {
      const style = origGetComputedStyle.apply(this, arguments);
      if (!isExtensionDisabledForSite && isBaitElement(el)) {
        return new Proxy(style, {
          get(target, prop) {
            if (prop === 'display') return 'block';
            if (prop === 'visibility') return 'visible';
            if (prop === 'opacity') return '1';
            if (prop === 'height') return '250px';
            if (prop === 'width') return '300px';
            const val = target[prop];
            return typeof val === 'function' ? val.bind(target) : val;
          }
        });
      }
      return style;
    }, 'getComputedStyle');

    const probePatterns = [
      'pagead/js/adsbygoogle.js',
      'doubleclick.net/pagead',
      'googlesyndication.com/pagead',
      'securepubads.g.doubleclick.net/tag/js/gpt.js',
      'adservice.google.com',
      'static.ads-twitter.com',
      'connect.facebook.net/en_US/fbevents.js'
    ];

    const origFetch = window.fetch;
    window.fetch = cloakNativeFunction(async function (...args) {
      if (!isExtensionDisabledForSite) {
        const reqUrl = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';
        if (probePatterns.some((p) => reqUrl.includes(p))) {
          return new Response('/* Ad SDK Loaded */', {
            status: 200,
            statusText: 'OK',
            headers: { 'Content-Type': 'application/javascript' }
          });
        }
      }
      return origFetch.apply(this, args);
    }, 'fetch');

    const origXhrOpen = XMLHttpRequest.prototype.open;
    const origXhrSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = cloakNativeFunction(function (method, url, ...rest) {
      this._xterReqUrl = typeof url === 'string' ? url : String(url || '');
      return origXhrOpen.apply(this, [method, url, ...rest]);
    }, 'open');

    XMLHttpRequest.prototype.send = cloakNativeFunction(function (...args) {
      if (
        !isExtensionDisabledForSite &&
        this._xterReqUrl &&
        probePatterns.some((p) => this._xterReqUrl.includes(p))
      ) {
        Object.defineProperty(this, 'readyState', { value: 4 });
        Object.defineProperty(this, 'status', { value: 200 });
        Object.defineProperty(this, 'statusText', { value: 'OK' });
        Object.defineProperty(this, 'responseText', { value: '/* Ad SDK Loaded */' });
        setTimeout(() => {
          if (typeof this.onreadystatechange === 'function') this.onreadystatechange();
          if (typeof this.onload === 'function') this.onload();
        }, 4);
        return;
      }
      return origXhrSend.apply(this, args);
    }, 'send');

    // Chặn sendBeacon gửi dữ liệu theo dõi quảng cáo / phát hiện AdBlock
    if (navigator.sendBeacon) {
      const origSendBeacon = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = cloakNativeFunction(function (url, data) {
        if (!isExtensionDisabledForSite && typeof url === 'string' && isSuspiciousOrAd(url)) {
          return true;
        }
        return origSendBeacon(url, data);
      }, 'sendBeacon');
    }
  }

  initStealthAntiAdBlockBypass();

  // =========================================================================
  // PHẦN 2: LOẠI BỎ QUẢNG CÁO YOUTUBE TẬN GỐC & KHÔNG ĐỨNG HÌNH CUỐI QC
  // =========================================================================
  if (isYouTube) {
    const AD_JSON_KEYS = [
      'adPlacements',
      'adSlots',
      'playerAds',
      'adBreakHeartbeatParams'
    ];

    function stripYouTubeAdsFromObject(obj) {
      if (!obj || typeof obj !== 'object' || isExtensionDisabledForSite) return obj;
      let removed = false;
      for (const key of AD_JSON_KEYS) {
        if (key in obj) {
          delete obj[key];
          removed = true;
        }
      }
      if (obj.playerResponse && typeof obj.playerResponse === 'object') {
        stripYouTubeAdsFromObject(obj.playerResponse);
      }
      if (removed) {
        reportBlockedToPopup('youtube.com/youtubei/v1/player', 'Triệt tiêu luồng QC YT');
      }
      return obj;
    }

    let internalInitialPlayerResponse = window.ytInitialPlayerResponse;
    if (internalInitialPlayerResponse) {
      stripYouTubeAdsFromObject(internalInitialPlayerResponse);
    }
    try {
      Object.defineProperty(window, 'ytInitialPlayerResponse', {
        configurable: true,
        get: () => internalInitialPlayerResponse,
        set: (val) => {
          internalInitialPlayerResponse = stripYouTubeAdsFromObject(val);
        }
      });
    } catch (e) {}

    const origJsonParse = JSON.parse;
    JSON.parse = cloakNativeFunction(function (text, reviver) {
      const data = origJsonParse.call(this, text, reviver);
      if (!isExtensionDisabledForSite && data && typeof data === 'object') {
        if ('adPlacements' in data || 'playerAds' in data || 'adSlots' in data) {
          stripYouTubeAdsFromObject(data);
        }
      }
      return data;
    }, 'parse');

    const origResponseJson = Response.prototype.json;
    Response.prototype.json = cloakNativeFunction(async function () {
      const data = await origResponseJson.apply(this, arguments);
      if (!isExtensionDisabledForSite && data && typeof data === 'object') {
        if ('adPlacements' in data || 'playerAds' in data || 'adSlots' in data) {
          stripYouTubeAdsFromObject(data);
        }
      }
      return data;
    }, 'json');

    let lastLoggedYtAdTime = 0;
    let wasMutedBeforeAd = false;
    let savedPlaybackRate = 1;
    let isHandlingAd = false;
    let adStartTime = 0;

    const SKIP_BUTTON_SELECTORS = [
      '.ytp-ad-skip-button',
      '.ytp-ad-skip-button-modern',
      '.ytp-skip-ad-button',
      '.ytp-ad-skip-button-slot button',
      '.ytp-ad-skip-button-container button',
      'button.ytp-ad-skip-button-modern',
      '.ytp-ad-survey-answer-button',
      '[id^="skip-button"] button'
    ].join(', ');

    function triggerCleanClick(el) {
      if (!el) return;
      try {
        const rect = el.getBoundingClientRect();
        const clientX = rect.left + (rect.width || 10) / 2;
        const clientY = rect.top + (rect.height || 10) / 2;
        const opts = {
          bubbles: true,
          cancelable: true,
          view: window,
          clientX: clientX,
          clientY: clientY,
          button: 0,
          buttons: 1
        };

        el.dispatchEvent(new PointerEvent('pointerdown', opts));
        el.dispatchEvent(new MouseEvent('mousedown', opts));
        el.dispatchEvent(new PointerEvent('pointerup', { ...opts, buttons: 0 }));
        el.dispatchEvent(new MouseEvent('mouseup', { ...opts, buttons: 0 }));
        el.click();
      } catch (e) {
        try { el.click(); } catch (err) {}
      }
    }

    function processYouTubePlayer() {
      if (isExtensionDisabledForSite) return;

      const enforcementModal = document.querySelector(
        'ytd-enforcement-message-view-model, tp-yt-paper-dialog:has(ytd-enforcement-message-view-model)'
      );
      if (enforcementModal) {
        enforcementModal.remove();
        document.querySelectorAll('tp-yt-iron-overlay-backdrop').forEach((b) => b.remove());
        document.body.style.overflow = 'auto';

        const video = document.querySelector('video.html5-main-video');
        if (video && video.paused) {
          video.play().catch(() => {});
        }
        reportBlockedToPopup('YouTube Anti-AdBlock Popup', 'Bypass Cảnh báo YT');
      }

      const player = document.querySelector('#movie_player');
      const video = document.querySelector('video.html5-main-video');

      if (player && video) {
        const isAdShowing =
          player.classList.contains('ad-showing') ||
          player.classList.contains('ad-interrupting');

        if (isAdShowing) {
          const now = Date.now();
          if (!isHandlingAd) {
            isHandlingAd = true;
            adStartTime = now;
            wasMutedBeforeAd = video.muted;
            if (video.playbackRate > 0 && video.playbackRate <= 4) {
              savedPlaybackRate = video.playbackRate;
            }
          }

          const skipButtons = document.querySelectorAll(SKIP_BUTTON_SELECTORS);
          skipButtons.forEach((btn) => triggerCleanClick(btn));

          video.muted = true;
          try {
            video.playbackRate = 16;
          } catch (e) {}

          if (video.readyState >= 2 && isFinite(video.duration) && video.duration > 0.3) {
            if (video.currentTime < video.duration - 0.05) {
              try {
                video.currentTime = video.duration - 0.05;
              } catch (e) {}
            } else {
              video.dispatchEvent(new Event('ended'));
              if (typeof player.finishAd === 'function') {
                try { player.finishAd(); } catch (e) {}
              }
              if (typeof player.cancelPlayback === 'function' && now - adStartTime > 1800) {
                try {
                  player.cancelPlayback();
                  player.playVideo();
                } catch (e) {}
              }
            }
          }

          if (video.paused && video.readyState >= 2) {
            video.play().catch(() => {});
          }

          if (now - lastLoggedYtAdTime > 3000) {
            lastLoggedYtAdTime = now;
            reportBlockedToPopup('youtube.com (Video Ad)', 'Bỏ qua QC YouTube');
          }
        } else if (isHandlingAd) {
          isHandlingAd = false;
          adStartTime = 0;
          video.muted = wasMutedBeforeAd;
          try {
            video.playbackRate = savedPlaybackRate || 1;
          } catch (e) {}

          if (video.paused) {
            video.play().catch(() => {});
          }
        }
      }

      const overlayCloseBtn = document.querySelector('.ytp-ad-overlay-close-button');
      if (overlayCloseBtn) {
        triggerCleanClick(overlayCloseBtn);
      }
    }

    setInterval(processYouTubePlayer, 120);

    let playerObserved = false;
    const attachPlayerObserver = setInterval(() => {
      const playerEl = document.querySelector('#movie_player');
      if (playerEl && !playerObserved) {
        playerObserved = true;
        clearInterval(attachPlayerObserver);
        const obs = new MutationObserver(() => processYouTubePlayer());
        obs.observe(playerEl, { attributes: true, attributeFilter: ['class'] });
      }
    }, 300);

    setInterval(() => {
      if (isExtensionDisabledForSite) return;
      document
        .querySelectorAll(
          'ytd-ad-slot-renderer, ytd-rich-item-renderer:has(ytd-ad-slot-renderer), ytd-banner-promo-renderer, ytd-statement-banner-renderer, ytd-in-feed-ad-layout-renderer, ytd-display-ad-renderer, ytd-promoted-sparkles-web-renderer'
        )
        .forEach((adEl) => adEl.remove());
    }, 400);
  }

  // =========================================================================
  // PHẦN 3: SIÊU CẤP DIỆT CLICKJACKING, POPUNDER & BẢO VỆ MENU UI NGƯỜI DÙNG
  // =========================================================================
  try {
    Object.defineProperty(window, 'urlPopup', {
      get: () => '',
      set: () => {},
      configurable: false
    });
  } catch (e) {}

  try {
    const origAssign = window.location.assign.bind(window.location);
    const origReplace = window.location.replace.bind(window.location);

    window.location.assign = cloakNativeFunction(function (url) {
      if (!isExtensionDisabledForSite && !isTrustedAppContext() && isSuspiciousOrAd(url)) {
        if (!isSessionAllowed()) {
          reportBlockedToPopup(url, 'Chặn Location.assign');
          showCocCocToast(url, () => origAssign(url));
          return;
        }
      }
      return origAssign(url);
    }, 'assign');

    window.location.replace = cloakNativeFunction(function (url) {
      if (!isExtensionDisabledForSite && !isTrustedAppContext() && isSuspiciousOrAd(url)) {
        if (!isSessionAllowed()) {
          reportBlockedToPopup(url, 'Chặn Location.replace');
          showCocCocToast(url, () => origReplace(url));
          return;
        }
      }
      return origReplace(url);
    }, 'replace');
  } catch (e) {}

  window.open = cloakNativeFunction(function (url, target, features) {
    if (isExtensionDisabledForSite || isTrustedAppContext()) {
      return originalWindowOpen.apply(this, arguments);
    }

    if (!url || url === 'about:blank') {
      reportBlockedToPopup('about:blank', 'Popunder ẩn');
      return null;
    }

    if (isSuspiciousOrAd(url)) {
      if (isSessionAllowed()) {
        return originalWindowOpen.apply(this, arguments);
      }
      reportBlockedToPopup(url, 'Popup / Tab quảng cáo');
      showCocCocToast(url, () => {
        originalWindowOpen.call(window, url, '_blank', 'noopener');
      });
      return null;
    }

    return originalWindowOpen.apply(this, arguments);
  }, 'open');

  HTMLAnchorElement.prototype.click = cloakNativeFunction(function () {
    if (isExtensionDisabledForSite || isTrustedAppContext()) {
      return originalAnchorClick.apply(this, arguments);
    }

    const href = this.getAttribute('href') || this.href;
    if (href && isSuspiciousOrAd(href)) {
      if (isSessionAllowed()) {
        return originalAnchorClick.apply(this, arguments);
      }
      reportBlockedToPopup(href, 'Chuyển hướng ngầm');
      showCocCocToast(href, () => {
        originalWindowOpen.call(window, href, '_blank', 'noopener');
      });
      return;
    }
    return originalAnchorClick.apply(this, arguments);
  }, 'click');

  function interceptSuspiciousInteraction(e) {
    if (isExtensionDisabledForSite || isTrustedAppContext()) return;
    if (e.target.closest('#cc-adguard-toast')) return;

    // 1. Bảo vệ tuyệt đối nút mở menu hồ sơ, avatar, dropdown của trang web
    if (isLegitimateUIControl(e.target)) {
      return;
    }

    // 2. Diệt lớp phủ vô hình đè lên trình phát hoặc toàn màn hình (Clickjacking)
    const targetEl = e.target;
    if (targetEl && targetEl.nodeType === 1 && targetEl !== document.body && targetEl !== document.documentElement) {
      const style = window.getComputedStyle(targetEl);
      const zIndex = parseInt(style.zIndex, 10);
      const isTransparent =
        parseFloat(style.opacity) === 0 ||
        style.backgroundColor === 'rgba(0, 0, 0, 0)' ||
        style.backgroundColor === 'transparent';

      const isFullScreenCover =
        (style.position === 'fixed' || style.position === 'absolute') &&
        !isNaN(zIndex) &&
        zIndex >= 9999 &&
        isTransparent &&
        targetEl.offsetWidth >= window.innerWidth * 0.85 &&
        targetEl.offsetHeight >= window.innerHeight * 0.85 &&
        targetEl.children.length === 0 &&
        !targetEl.closest('#movie_player, .jwplayer, .plyr, .vjs-tech, video, header, nav, .modal, .dropdown-menu');

      if (isFullScreenCover) {
        e.preventDefault();
        e.stopImmediatePropagation();
        targetEl.remove();
        reportBlockedToPopup(window.location.hostname + ' (Invisible Overlay)', 'Diệt lớp phủ Clickjacking');
        return;
      }
    }

    // 3. Chặn liên kết cá độ / quảng cáo độc hại
    const anchor = e.target.closest('a');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;

    if (isSuspiciousOrAd(href)) {
      if (isSessionAllowed()) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      if (e.type === 'click') {
        reportBlockedToPopup(anchor.href, 'Liên kết quảng cáo / Cá độ');
        showCocCocToast(anchor.href, () => {
          if (anchor.target === '_blank') {
            originalWindowOpen.call(window, anchor.href, '_blank', 'noopener');
          } else {
            window.location.href = anchor.href;
          }
        });
      }
    }
  }

  ['pointerdown', 'mousedown', 'click'].forEach((eventName) => {
    document.addEventListener(eventName, interceptSuspiciousInteraction, true);
  });

  // Dọn dẹp các thuộc tính onclick gài bẫy trực tiếp trên body/html
  setInterval(() => {
    if (isExtensionDisabledForSite || isTrustedAppContext()) return;
    if (document.body && document.body.getAttribute('onclick')) {
      const fnStr = document.body.getAttribute('onclick') || '';
      if (fnStr.includes('open') || fnStr.includes('http') || fnStr.includes('pop')) {
        document.body.removeAttribute('onclick');
        reportBlockedToPopup(window.location.hostname + ' (body.onclick)', 'Gỡ bẫy Click toàn trang');
      }
    }
  }, 800);

  const domCleaner = new MutationObserver((mutations) => {
    if (isExtensionDisabledForSite || isTrustedAppContext()) return;

    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== 1) continue;

        if (node.tagName === 'SCRIPT' && node.src && isSuspiciousOrAd(node.src)) {
          reportBlockedToPopup(node.src, 'Script QC động');
          node.remove();
          continue;
        }

        if (node.tagName === 'IFRAME' && node.src && isSuspiciousOrAd(node.src)) {
          reportBlockedToPopup(node.src, 'Iframe quảng cáo');
          node.remove();
          continue;
        }

        if (node.tagName === 'A' && node.href && isSuspiciousOrAd(node.href)) {
          const rect = node.getBoundingClientRect();
          if (rect.width > 300 && rect.height > 200 && !node.textContent.trim()) {
            reportBlockedToPopup(node.href, 'Lớp phủ quảng cáo');
            node.remove();
          }
        }
      }
    }
  });

  domCleaner.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();
