(function () {
  'use strict';

  let isExtensionDisabledForSite = false;

  // Lắng nghe trạng thái bật/tắt từ bridge.js
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    if (event.data && event.data.source === 'CC_ADGUARD_ISOLATED' && event.data.type === 'EXTENSION_STATE') {
      isExtensionDisabledForSite = Boolean(event.data.disabled);
    }
  });

  const currentHostname = window.location.hostname.toLowerCase();
  const isYouTube = currentHostname === 'youtube.com' || currentHostname.endsWith('.youtube.com');
  const SESSION_KEY = 'cc_guard_allow_' + currentHostname;

  // Các trang web ứng dụng / mạng xã hội cần cho phép mở popup/cửa sổ con (VD: gọi video Facebook/Messenger)
  const TRUSTED_APP_HOSTS = [
    'facebook.com',
    'messenger.com',
    'google.com',
    'meet.google.com',
    'accounts.google.com',
    'github.com',
    'microsoft.com',
    'live.com',
    'zalo.me',
    'discord.com',
    'telegram.org'
  ];

  function isTrustedAppContext() {
    return TRUSTED_APP_HOSTS.some(
      (d) => currentHostname === d || currentHostname.endsWith('.' + d)
    );
  }

  // Các domain đích an toàn không bị coi là quảng cáo ngoài ý muốn
  const SAFE_DOMAINS = [
    currentHostname,
    'facebook.com',
    'messenger.com',
    'fbcdn.net',
    'fbsbx.com',
    'google.com',
    'youtube.com',
    'youtu.be',
    'googlevideo.com',
    'github.com',
    'microsoft.com',
    'live.com',
    'apple.com',
    'discord.gg',
    'discord.com',
    't.me',
    'telegram.org',
    'zalo.me',
    'wikipedia.org',
    'reddit.com',
    'x.com',
    'twitter.com'
  ];

  // Từ khóa nhận diện link quảng cáo / nhà cái / cá độ / chuyển hướng ngầm
  const AD_PATTERNS = [
    'mplmncb', 'go88', 'sunwin', 'xoilac', 'mm88', 'xx88', 'mb66', 'hi88', 'shbet',
    'jun88', 'new88', 'f8bet', '789bet', 'bk8', 'w88', 'm88', 'fb88', 'vn88', '188bet',
    'gk88', '789club', '789-club', 'fun88', 'kubet', 'ku11', 'taixiu', 'nhacai', 'cado',
    'bet', 'casino', 'lode', 'xoso', 'slot', 'banca', 'nohu', 'daga',
    'popunder', 'popup', 'redirect', 'aff', 'truyentv.link', 'clickadu', 'hilltopads',
    'doubleclick', 'googlesyndication', 'adnxs', 'taboola', 'outbrain',
    'mgid', 'exoclick', 'propellerads', 'popads', 'adsterra', 'monetag', 'popcash',
    'adsco.re', 'acscdn', 'onclkds', 'trafficjunky', 'juicyads'
  ];

  // Các trang web phim/anime/truyện thường dùng cơ chế nhảy tab cá độ toàn trang
  const AGGRESSIVE_SITE_KEYWORDS = ['anime', 'phim', 'truyen', 'manga', 'manhwa', 'nettruyen', 'motchill', 'rophim'];
  function isAggressiveAdSite() {
    return AGGRESSIVE_SITE_KEYWORDS.some((kw) => currentHostname.includes(kw));
  }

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
      const parsed = new URL(urlStr, window.location.origin);
      if (
        parsed.protocol === 'javascript:' ||
        parsed.protocol === 'mailto:' ||
        parsed.protocol === 'tel:' ||
        parsed.protocol === 'blob:'
      ) {
        return true;
      }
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

  function isSuspiciousOrAd(urlStr) {
    if (!urlStr) return false;
    if (isSafeUrl(urlStr)) return false;

    const lower = urlStr.toLowerCase();
    if (isAggressiveAdSite()) {
      return true;
    }
    return AD_PATTERNS.some((kw) => lower.includes(kw));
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
  // PHẦN 1: VƯỢT QUA QUÉT ADBLOCK CHO CÁC TRANG WEB (BỎ QUA YOUTUBE ĐỂ TRÁNH LỖI 282054944)
  // =========================================================================
  function initAntiAdBlockBypassForWebsites() {
    if (isExtensionDisabledForSite || isYouTube) return;

    try {
      if (!window.adsbygoogle) {
        window.adsbygoogle = {
          loaded: true,
          push: function () {
            return 0;
          }
        };
      }
      const fakeFlags = ['canRunAds', 'isAdBlockActive', 'adblockEnabled', 'hasAdblock', 'isAdblock'];
      for (const flag of fakeFlags) {
        const expectedValue = flag === 'canRunAds';
        try {
          Object.defineProperty(window, flag, {
            get: () => expectedValue,
            set: () => {},
            configurable: true
          });
        } catch (e) {}
      }
    } catch (e) {}

    // Đánh lừa kiểm tra kích thước phần tử mồi nhử (Bait Elements)
    const baitClasses = ['adsbox', 'ad-banner', 'ad-placeholder', 'pub_300x250', 'text-ad'];
    function isBaitElement(el) {
      if (!el || !el.classList) return false;
      return baitClasses.some((cls) => el.classList.contains(cls));
    }

    const origOffsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
    const origOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');

    if (origOffsetHeight && origOffsetHeight.get) {
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
        configurable: true,
        get: function () {
          if (!isExtensionDisabledForSite && isBaitElement(this)) {
            return 250;
          }
          return origOffsetHeight.get.call(this);
        }
      });
    }

    if (origOffsetWidth && origOffsetWidth.get) {
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        get: function () {
          if (!isExtensionDisabledForSite && isBaitElement(this)) {
            return 300;
          }
          return origOffsetWidth.get.call(this);
        }
      });
    }

    // Giả lập phản hồi HTTP 200 OK cho các script thăm dò quảng cáo trên các trang web thông thường
    const probePatterns = [
      'pagead/js/adsbygoogle.js',
      'doubleclick.net/pagead',
      'googlesyndication.com/pagead'
    ];

    const origFetch = window.fetch;
    window.fetch = async function (...args) {
      if (!isExtensionDisabledForSite) {
        const reqUrl = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';
        if (probePatterns.some((p) => reqUrl.includes(p))) {
          return new Response('', {
            status: 200,
            statusText: 'OK',
            headers: { 'Content-Type': 'application/javascript' }
          });
        }
      }
      return origFetch.apply(this, args);
    };

    const origXhrOpen = XMLHttpRequest.prototype.open;
    const origXhrSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function (method, url, ...rest) {
      this._xterReqUrl = typeof url === 'string' ? url : String(url || '');
      return origXhrOpen.apply(this, [method, url, ...rest]);
    };

    XMLHttpRequest.prototype.send = function (...args) {
      if (
        !isExtensionDisabledForSite &&
        this._xterReqUrl &&
        probePatterns.some((p) => this._xterReqUrl.includes(p))
      ) {
        Object.defineProperty(this, 'readyState', { value: 4 });
        Object.defineProperty(this, 'status', { value: 200 });
        Object.defineProperty(this, 'statusText', { value: 'OK' });
        Object.defineProperty(this, 'responseText', { value: '' });
        setTimeout(() => {
          if (typeof this.onreadystatechange === 'function') this.onreadystatechange();
          if (typeof this.onload === 'function') this.onload();
        }, 5);
        return;
      }
      return origXhrSend.apply(this, args);
    };
  }

  initAntiAdBlockBypassForWebsites();

  // =========================================================================
  // PHẦN 2: BỎ QUA QUẢNG CÁO YOUTUBE CHUẨN MSE (KHÔNG XOÁY BUFFERING & TỰ PHÁT VIDEO)
  // =========================================================================
  if (isYouTube) {
    let lastLoggedYtAdTime = 0;
    let wasMutedBeforeAd = false;
    let savedPlaybackRate = 1;
    let isHandlingAd = false;
    let lastSeekTimestamp = 0;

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
        if (rect.width === 0 && rect.height === 0) return;
        const clientX = rect.left + rect.width / 2;
        const clientY = rect.top + rect.height / 2;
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
        try {
          el.click();
        } catch (err) {}
      }
    }

    function processYouTubePlayer() {
      if (isExtensionDisabledForSite) return;

      // 1. Gỡ bỏ popup cảnh báo AdBlock của YouTube nếu xuất hiện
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

      // 2. Xử lý luồng quảng cáo an toàn cho bộ giải mã MSE (không gây xoáy loading)
      const player = document.querySelector('#movie_player');
      const video = document.querySelector('video.html5-main-video');

      if (player && video) {
        const isAdShowing =
          player.classList.contains('ad-showing') ||
          player.classList.contains('ad-interrupting');

        if (isAdShowing) {
          if (!isHandlingAd) {
            isHandlingAd = true;
            wasMutedBeforeAd = video.muted;
            if (video.playbackRate > 0 && video.playbackRate <= 4) {
              savedPlaybackRate = video.playbackRate;
            }
          }

          // Tắt tiếng và đặt tốc độ tối đa an toàn của Chromium MSE (8x) để không treo decoder
          video.muted = true;
          if (video.playbackRate !== 8) {
            try {
              video.playbackRate = 8;
            } catch (e) {}
          }

          // Chỉ tua 1 lần mỗi 600ms khi dữ liệu đã sẵn sàng (readyState >= 2) và chừa 0.15s biên an toàn để MSE không bị kẹt buffering
          const now = Date.now();
          if (
            video.readyState >= 2 &&
            isFinite(video.duration) &&
            video.duration > 0.5 &&
            video.currentTime < video.duration - 0.25 &&
            now - lastSeekTimestamp > 600
          ) {
            lastSeekTimestamp = now;
            try {
              video.currentTime = Math.max(0, video.duration - 0.15);
            } catch (e) {}
          }

          // Tự động bấm nút Skip ngay khi nút hiển thị
          const skipButtons = document.querySelectorAll(SKIP_BUTTON_SELECTORS);
          skipButtons.forEach((btn) => triggerCleanClick(btn));

          // Giữ luồng quảng cáo chạy qua thật nhanh để tự chuyển sang video chính
          if (video.paused && video.readyState >= 2) {
            video.play().catch(() => {});
          }

          if (now - lastLoggedYtAdTime > 3000) {
            lastLoggedYtAdTime = now;
            reportBlockedToPopup('youtube.com (Video Ad)', 'Bỏ qua QC YouTube');
          }
        } else if (isHandlingAd) {
          // Quảng cáo vừa kết thúc -> khôi phục nguyên trạng âm thanh, tốc độ và tự động phát video chính
          isHandlingAd = false;
          lastSeekTimestamp = 0;
          video.muted = wasMutedBeforeAd;
          try {
            video.playbackRate = savedPlaybackRate || 1;
          } catch (e) {}

          if (video.paused) {
            video.play().catch(() => {});
          }
        }
      }

      // 3. Đóng banner quảng cáo chữ X nổi trên khung video
      const overlayCloseBtn = document.querySelector('.ytp-ad-overlay-close-button');
      if (overlayCloseBtn) {
        triggerCleanClick(overlayCloseBtn);
      }
    }

    // Chu kỳ 150ms ổn định (không ép CPU/MSE 60fps gây xoáy tròn)
    setInterval(processYouTubePlayer, 150);

    // Kết hợp MutationObserver chỉ theo dõi thay đổi class trên #movie_player để bắt khoảnh khắc vào/thoát quảng cáo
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

    // Dọn dẹp các thẻ quảng cáo ngoài trang chủ & thanh đề xuất YouTube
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
  // PHẦN 3: DIỆT CLICKJACKING, LỚP PHỦ VÔ HÌNH & CHUYỂN HƯỚNG CÁ ĐỘ (ANIMEVIETSUB, V.V.)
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

    window.location.assign = function (url) {
      if (!isExtensionDisabledForSite && !isTrustedAppContext() && isSuspiciousOrAd(url)) {
        if (!isSessionAllowed()) {
          reportBlockedToPopup(url, 'Chặn Location.assign');
          showCocCocToast(url, () => origAssign(url));
          return;
        }
      }
      return origAssign(url);
    };

    window.location.replace = function (url) {
      if (!isExtensionDisabledForSite && !isTrustedAppContext() && isSuspiciousOrAd(url)) {
        if (!isSessionAllowed()) {
          reportBlockedToPopup(url, 'Chặn Location.replace');
          showCocCocToast(url, () => origReplace(url));
          return;
        }
      }
      return origReplace(url);
    };
  } catch (e) {}

  window.open = function (url, target, features) {
    if (isExtensionDisabledForSite || isTrustedAppContext()) {
      return originalWindowOpen.apply(this, arguments);
    }

    if (!url || url === 'about:blank') {
      reportBlockedToPopup('about:blank', 'Popunder ẩn');
      return null;
    }

    if (!isSafeUrl(url)) {
      if (isSessionAllowed()) {
        return originalWindowOpen.apply(this, arguments);
      }
      reportBlockedToPopup(url, 'Popup / Tab mới');
      showCocCocToast(url, () => {
        originalWindowOpen.call(window, url, '_blank', 'noopener');
      });
      return null;
    }

    return originalWindowOpen.apply(this, arguments);
  };

  HTMLAnchorElement.prototype.click = function () {
    if (isExtensionDisabledForSite || isTrustedAppContext()) {
      return originalAnchorClick.apply(this, arguments);
    }

    const href = this.getAttribute('href') || this.href;
    if (href && !isSafeUrl(href)) {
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
  };

  function interceptSuspiciousInteraction(e) {
    if (isExtensionDisabledForSite || isTrustedAppContext()) return;
    if (e.target.closest('#cc-adguard-toast')) return;

    const targetEl = e.target;
    if (targetEl && targetEl.nodeType === 1 && targetEl !== document.body && targetEl !== document.documentElement) {
      const style = window.getComputedStyle(targetEl);
      const zIndex = parseInt(style.zIndex, 10);
      const isOverlay =
        (style.position === 'fixed' || style.position === 'absolute') &&
        !isNaN(zIndex) &&
        zIndex >= 999 &&
        (parseFloat(style.opacity) === 0 || style.backgroundColor === 'rgba(0, 0, 0, 0)' || style.backgroundColor === 'transparent') &&
        targetEl.offsetWidth > window.innerWidth * 0.5 &&
        targetEl.offsetHeight > window.innerHeight * 0.5 &&
        !targetEl.closest('#movie_player, .jwplayer, .plyr, .vjs-tech, video');

      if (isOverlay) {
        e.preventDefault();
        e.stopImmediatePropagation();
        targetEl.remove();
        reportBlockedToPopup(window.location.hostname + ' (Invisible Overlay)', 'Diệt lớp phủ Clickjacking');
        return;
      }
    }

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
