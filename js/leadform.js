/**
 * leadform.js
 * Task 3 – Lead Capture Form on Video
 *
 * Logic:
 * - Monitor YouTube player state via IFrame API
 * - Track cumulative watch time (not wall-clock time, so pausing halts it)
 * - At 6s of actual watch time → show overlay with CSS scale+opacity animation
 * - Validate form, show success, store in localStorage to prevent re-showing
 * - Close button pauses form logic; user can dismiss and keep watching
 *
 * Why cumulative watch time instead of setTimeout(6000)?
 * setTimeout would fire even if user pauses immediately. Tracking
 * getCurrentTime() changes ensures we only count actual viewed seconds,
 * which is more accurate for advertisers measuring real engagement.
 */

(function () {
  'use strict';

  /* ── Constants ──────────────────────────────────────── */
  const TRIGGER_SECONDS = 6;
  const LS_KEY          = 'leadForm_submitted_RJTCAL1DRro';
  const VIDEO_ID        = 'RJTCAL1DRro';

  /* ── DOM refs ───────────────────────────────────────── */
  const overlay      = document.getElementById('leadOverlay');
  const successPanel = document.getElementById('leadSuccess');
  const closeBtn     = document.getElementById('leadClose');
  const submitBtn    = document.getElementById('leadSubmit');
  const successClose = document.getElementById('successClose');
  const progressBar  = document.getElementById('progressBar');
  const progressTime = document.getElementById('progressTime');
  const watchProg    = document.getElementById('watchProgress');

  if (!overlay) return;

  /* ── State ──────────────────────────────────────────── */
  let leadPlayer         = null;
  let leadYtReady        = false;
  let watchTimer         = null;
  let watchedSeconds     = 0;
  let formShown          = false;
  let formDismissed      = false; // user clicked X — don't re-show

  /* ── Check localStorage ─────────────────────────────── */
  if (localStorage.getItem(LS_KEY) === 'true') {
    // User already submitted — hide progress bar, never show form
    if (watchProg) watchProg.style.display = 'none';
    formShown = true; // prevent trigger
  }

  /* ── Show overlay (smooth fade + scale) ─────────────── */
  function showForm() {
    if (formShown || formDismissed) return;
    formShown = true;

    // Pause video while form is visible
    if (leadYtReady && leadPlayer) {
      leadPlayer.pauseVideo();
    }

    overlay.classList.add('visible');
  }

  /* ── Hide overlay ───────────────────────────────────── */
  function hideOverlay() {
    overlay.classList.remove('visible');
  }

  /* ── Watch-time tracking via polling ────────────────── */
  /**
   * We poll getCurrentTime() every 500ms.
   * If the value increased since last poll → player is playing → increment counter.
   * This correctly handles: pause, seek-backwards, buffering.
   */
  let lastKnownTime = -1;

  function startWatchTracking() {
    clearInterval(watchTimer);
    watchTimer = setInterval(() => {
      if (!leadYtReady || !leadPlayer) return;
      if (formShown) {
        clearInterval(watchTimer);
        return;
      }

      const state = leadPlayer.getPlayerState();
      if (state !== 1) return; // 1 = playing

      const now = leadPlayer.getCurrentTime();

      if (lastKnownTime >= 0 && now > lastKnownTime) {
        const delta = now - lastKnownTime;
        if (delta < 2) { // ignore large jumps (seeks)
          watchedSeconds += delta;
        }
      }

      lastKnownTime = now;

      // Update progress UI
      const pct = Math.min((watchedSeconds / TRIGGER_SECONDS) * 100, 100);
      if (progressBar)  progressBar.style.width = pct + '%';
      if (progressTime) progressTime.textContent =
        `${Math.min(Math.floor(watchedSeconds), TRIGGER_SECONDS)}s / ${TRIGGER_SECONDS}s`;

      if (watchedSeconds >= TRIGGER_SECONDS) {
        clearInterval(watchTimer);
        showForm();
      }
    }, 500);
  }

  /* ── Form validation ────────────────────────────────── */
  function validateForm() {
    const name  = document.getElementById('leadName');
    const email = document.getElementById('leadEmail');
    const phone = document.getElementById('leadPhone');
    let   valid = true;

    [name, email, phone].forEach((el) => el.classList.remove('error'));

    if (!name.value.trim()) {
      name.classList.add('error');
      valid = false;
    }

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email.value.trim())) {
      email.classList.add('error');
      valid = false;
    }

    const phoneRe = /^[+\d\s\-()]{7,15}$/;
    if (!phoneRe.test(phone.value.trim())) {
      phone.classList.add('error');
      valid = false;
    }

    return valid;
  }

  /* ── Submit handler ─────────────────────────────────── */
  function handleSubmit() {
    if (!validateForm()) return;

    // Persist so popup never shows again
    try {
      localStorage.setItem(LS_KEY, 'true');
    } catch (e) { /* private browsing may throw */ }

    // Hide form, show success
    hideOverlay();
    successPanel.classList.add('visible');

    // Resume video after 1s
    setTimeout(() => {
      if (leadYtReady && leadPlayer) {
        leadPlayer.playVideo();
      }
    }, 1000);

    // Hide progress bar (already captured)
    if (watchProg) watchProg.style.display = 'none';
  }

  /* ── Close / dismiss ────────────────────────────────── */
  function dismissForm() {
    formDismissed = true;
    hideOverlay();

    // Resume video
    if (leadYtReady && leadPlayer) {
      leadPlayer.playVideo();
    }

    // Hide progress bar
    if (watchProg) watchProg.style.display = 'none';
  }

  /* ── Success close ──────────────────────────────────── */
  if (successClose) {
    successClose.addEventListener('click', () => {
      successPanel.classList.remove('visible');
    });
  }

  /* ── Wire up buttons ────────────────────────────────── */
  if (closeBtn)  closeBtn.addEventListener('click', dismissForm);
  if (submitBtn) submitBtn.addEventListener('click', handleSubmit);

  // Submit on Enter key inside form fields
  ['leadName', 'leadEmail', 'leadPhone'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSubmit();
    });
  });

  /* ── YouTube IFrame API callback ────────────────────── */
  window._leadOnPlayerReady = function (player) {
    leadPlayer  = player;
    leadYtReady = true;
    startWatchTracking();
  };

  window._leadOnStateChange = function (state) {
    // state 1 = playing — restart tracking if it was paused
    if (state === 1) startWatchTracking();
  };

  // Expose for app.js
  window.leadFormModule = {
    onPlayerReady:   window._leadOnPlayerReady,
    onStateChange:   window._leadOnStateChange,
    videoId:         VIDEO_ID,
  };
})();
