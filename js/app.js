/**
 * app.js
 * Central bootstrapper — runs after all other scripts are loaded.
 *
 * Responsibilities:
 * 1. Register the global onYouTubeIframeAPIReady callback
 *    (YouTube API calls this once the script is loaded)
 * 2. Create both players (chapters player + lead-form player)
 * 3. Wire state-change events from each player to the correct module
 *
 * Why one global callback for two players?
 * The YouTube IFrame API fires onYouTubeIframeAPIReady exactly once.
 * We must create both YT.Player instances inside that callback (or
 * after it), so this file owns that callback and delegates to modules.
 */

(function () {
  'use strict';

  /* ── Shared players store ───────────────────────────── */
  let chaptersPlayer = null;
  let leadPlayer     = null;

  /* ── Called by YouTube script once API is ready ─────── */
  window.onYouTubeIframeAPIReady = function () {

    // ── Task 2: Chapters player ──────────────────────────
    const chaptersEl = document.getElementById('ytPlayer');
    if (chaptersEl) {
      chaptersPlayer = new YT.Player('ytPlayer', {
        height: '100%',
        width:  '100%',
        videoId: 'RJTCAL1DRro', // initial video; chapters.js will load correct one
        playerVars: {
          autoplay:       0,
          rel:            0,
          modestbranding: 1,
          playsinline:    1,
          enablejsapi:    1,
        },
        events: {
          onReady: function (event) {
            // Hand player to chaptersModule
            if (window.chaptersModule && window.chaptersModule.onPlayerReady) {
              window.chaptersModule.onPlayerReady(event.target);
            }
          },
          onStateChange: function (event) {
            // YT.PlayerState.PLAYING = 1
            // No special handling needed for chapters player
          },
        },
      });
    }

    // ── Task 3: Lead-form player ─────────────────────────
    const leadEl = document.getElementById('leadPlayer');
    if (leadEl) {
      leadPlayer = new YT.Player('leadPlayer', {
        height: '100%',
        width:  '100%',
        videoId: window.leadFormModule ? window.leadFormModule.videoId : 'RJTCAL1DRro',
        playerVars: {
          autoplay:       0,
          rel:            0,
          modestbranding: 1,
          playsinline:    1,
          enablejsapi:    1,
        },
        events: {
          onReady: function (event) {
            if (window.leadFormModule && window.leadFormModule.onPlayerReady) {
              window.leadFormModule.onPlayerReady(event.target);
            }
          },
          onStateChange: function (event) {
            if (window.leadFormModule && window.leadFormModule.onStateChange) {
              window.leadFormModule.onStateChange(event.data);
            }
          },
        },
      });
    }
  };

  /* ── Smooth-scroll nav links ────────────────────────── */
  document.querySelectorAll('.nav-links a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

})();
