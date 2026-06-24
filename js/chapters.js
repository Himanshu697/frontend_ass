/**
 * chapters.js
 * Task 2 – Video Chapters System
 *
 * Architecture:
 * - videoData[]   : metadata + predefined chapters for the 3 given videos
 * - loadVideo()   : initialises / updates YouTube IFrame player
 * - renderChapters(): builds the chapter list DOM
 * - seekToChapter(): seeks player to timestamp
 * - highlightActiveChapter(): polls getCurrentTime() every second
 * - generateAutoChapters(): simulates auto-detection from a URL
 *
 * Why predefined chapters for the 3 videos?
 * The YouTube Data API v3 does not expose chapter data via client-side JS.
 * Server-side transcript parsing + NLP would be needed in production.
 * For this demo we ship curated chapters and provide a working simulation
 * for the auto-generator (clearly documented in code + UI).
 */

(function () {
  'use strict';

  /* ── Video data ─────────────────────────────────────── */
  const videoData = [
    {
      id: 'RJTCAL1DRro',
      title: 'Video 1 – Marketing Overview',
      chapters: [
        { time: 0,   title: 'Introduction' },
        { time: 45,  title: 'What Is Digital Marketing?' },
        { time: 120, title: 'Key Channels Explained' },
        { time: 240, title: 'SEO & Content Strategy' },
        { time: 360, title: 'Paid Ads Deep Dive' },
        { time: 480, title: 'Analytics & Tracking' },
        { time: 600, title: 'Building Your Funnel' },
        { time: 720, title: 'Wrap-up & Next Steps' },
      ],
    },
    {
      id: 'jj_aUFX8SV8',
      title: 'Video 2 – Product Launch',
      chapters: [
        { time: 0,   title: 'Opening' },
        { time: 30,  title: 'Problem Statement' },
        { time: 90,  title: 'Solution Overview' },
        { time: 180, title: 'Feature Walkthrough' },
        { time: 300, title: 'Live Demo' },
        { time: 450, title: 'Pricing & Plans' },
        { time: 540, title: 'Q&A Session' },
        { time: 630, title: 'Call to Action' },
      ],
    },
    {
      id: 'xmmxkmVSiq0',
      title: 'Video 3 – Tech Tutorial',
      chapters: [
        { time: 0,   title: 'Introduction & Setup' },
        { time: 60,  title: 'Core Concepts' },
        { time: 150, title: 'Writing Your First Code' },
        { time: 270, title: 'Understanding Errors' },
        { time: 390, title: 'Advanced Techniques' },
        { time: 510, title: 'Real-world Project' },
        { time: 660, title: 'Testing & Debugging' },
        { time: 780, title: 'Summary & Resources' },
      ],
    },
  ];

  /* ── State ──────────────────────────────────────────── */
  let currentVideoIndex = 0;
  let ytPlayer          = null;
  let ytReady           = false;
  let highlightInterval = null;

  /* ── DOM refs ───────────────────────────────────────── */
  const thumbsEl     = document.getElementById('videoThumbs');
  const chaptersList = document.getElementById('chaptersList');
  const vidPrevBtn   = document.getElementById('vidPrev');
  const vidNextBtn   = document.getElementById('vidNext');
  const generateBtn  = document.getElementById('generateBtn');
  const autoUrlInput = document.getElementById('autoUrlInput');
  const autoOutput   = document.getElementById('autoChapterOutput');

  if (!thumbsEl) return; // guard if section not present

  /* ── Build thumbnail nav ────────────────────────────── */
  function buildThumbs() {
    thumbsEl.innerHTML = '';
    videoData.forEach((v, i) => {
      const btn = document.createElement('button');
      btn.className = 'vid-thumb' + (i === currentVideoIndex ? ' active' : '');
      btn.innerHTML = `
        <span class="vid-thumb-num">${i + 1}</span>
        <span>${v.title}</span>
      `;
      btn.addEventListener('click', () => switchVideo(i));
      thumbsEl.appendChild(btn);
    });
  }

  /* ── Switch video ───────────────────────────────────── */
  function switchVideo(index) {
    currentVideoIndex = index;

    // Update thumb active state
    thumbsEl.querySelectorAll('.vid-thumb').forEach((el, i) =>
      el.classList.toggle('active', i === index)
    );

    // Load into player
    if (ytReady && ytPlayer) {
      ytPlayer.loadVideoById(videoData[index].id);
    }

    renderChapters(index);
  }

  /* ── Render chapters ────────────────────────────────── */
  function renderChapters(index) {
    const chapters = videoData[index].chapters;
    chaptersList.innerHTML = '';

    chapters.forEach((ch, i) => {
      const li = document.createElement('li');
      li.className = 'chapter-item' + (i === 0 ? ' active' : '');
      li.dataset.time  = ch.time;
      li.dataset.index = i;
      li.innerHTML = `
        <span class="chapter-play-icon">&#9654;</span>
        <span class="chapter-time">${formatTime(ch.time)}</span>
        <span class="chapter-title">${ch.title}</span>
      `;
      li.addEventListener('click', () => seekToChapter(ch.time, li));
      chaptersList.appendChild(li);
    });
  }

  /* ── Seek to chapter ────────────────────────────────── */
  function seekToChapter(seconds, clickedEl) {
    if (ytReady && ytPlayer) {
      ytPlayer.seekTo(seconds, true);
      ytPlayer.playVideo();
    }

    // Highlight the clicked item
    chaptersList.querySelectorAll('.chapter-item').forEach((el) =>
      el.classList.remove('active')
    );
    if (clickedEl) clickedEl.classList.add('active');
  }

  /* ── Auto highlight active chapter while playing ─────── */
  function startHighlightLoop() {
    clearInterval(highlightInterval);
    highlightInterval = setInterval(() => {
      if (!ytReady || !ytPlayer) return;
      if (ytPlayer.getPlayerState() !== 1) return; // 1 = playing

      const currentTime = ytPlayer.getCurrentTime();
      const chapters    = videoData[currentVideoIndex].chapters;

      // Find the last chapter whose start time <= currentTime
      let activeIdx = 0;
      for (let i = 0; i < chapters.length; i++) {
        if (currentTime >= chapters[i].time) activeIdx = i;
      }

      chaptersList.querySelectorAll('.chapter-item').forEach((el, i) =>
        el.classList.toggle('active', i === activeIdx)
      );

      // Auto-scroll chapter list to keep active chapter visible
      const activeEl = chaptersList.querySelector('.chapter-item.active');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 1000);
  }

  /* ── YouTube IFrame API callback ────────────────────── */
  // Assigned to window so the YouTube script can call it
  window._chaptersOnPlayerReady = function (player) {
    ytPlayer = player;
    ytReady  = true;
    player.loadVideoById(videoData[currentVideoIndex].id);
    startHighlightLoop();
  };

  /* ── Auto Chapter Generator ─────────────────────────── */
  /**
   * Production approach would be:
   *  1. Send URL to backend
   *  2. Backend fetches video transcript via youtube-transcript-api or Whisper
   *  3. NLP (sentence-transformers / GPT) detects topic boundaries
   *  4. Returns chapter list with timestamps
   *
   * Client-side demo: extract videoId, simulate a loading delay,
   * then produce deterministic mock chapters based on videoId hash.
   * If the URL matches one of our 3 known videos, use real chapters.
   */
  function generateAutoChapters() {
    const url     = autoUrlInput.value.trim();
    const videoId = extractVideoId(url);

    if (!videoId) {
      autoOutput.classList.remove('hidden');
      autoOutput.innerHTML = `
        <div class="auto-output-header" style="color:#fca5a5;">
          ⚠ Invalid YouTube URL. Please enter a valid link.
        </div>`;
      return;
    }

    autoOutput.classList.remove('hidden');
    autoOutput.innerHTML = `<p class="loader-text">⏳ Analysing video... detecting topic transitions...</p>`;

    // Simulate async processing delay
    setTimeout(() => {
      // Check if it's one of our 3 known videos
      const known = videoData.find((v) => v.id === videoId);
      const chapters = known ? known.chapters : generateMockChapters(videoId);

      let html = `
        <div class="auto-output-header">
          ✅ Chapters generated for: <code style="font-size:0.75rem;">${videoId}</code>
          ${known ? ' (from curated data)' : ' (auto-detected, demo)'}
        </div>`;

      chapters.forEach((ch) => {
        html += `
          <div class="auto-output-item">
            <span class="auto-time-badge">${formatTime(ch.time)}</span>
            <span>${ch.title}</span>
          </div>`;
      });

      html += `
        <div class="auto-notice">
          ℹ Production note: Real auto-detection uses server-side transcript
          extraction (youtube-transcript-api / Whisper) + NLP topic segmentation
          (TextTiling / LDA / GPT-4). Client JS alone cannot access transcripts
          due to CORS and YouTube API restrictions.
        </div>`;

      autoOutput.innerHTML = html;
    }, 1800);
  }

  /* ── Extract video ID from various URL formats ─────── */
  function extractVideoId(url) {
    if (!url) return null;
    const patterns = [
      /(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/,
    ];
    for (const re of patterns) {
      const match = url.match(re);
      if (match) return match[1];
    }
    return null;
  }

  /* ── Generate plausible mock chapters ──────────────── */
  function generateMockChapters(videoId) {
    // Deterministic from videoId so same URL always gives same chapters
    const seed      = videoId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const durations = [30, 60, 90, 120]; // spacing options
    const titles    = [
      'Introduction', 'Background & Context', 'Core Concept Overview',
      'Detailed Walkthrough', 'Key Insights', 'Live Examples',
      'Common Mistakes', 'Best Practices', 'Advanced Tips', 'Summary',
    ];

    const chapters = [{ time: 0, title: 'Introduction' }];
    let   cursor   = 0;

    for (let i = 1; i < 7; i++) {
      cursor += durations[(seed + i) % durations.length];
      chapters.push({ time: cursor, title: titles[i % titles.length] });
    }

    return chapters;
  }

  /* ── Utility: seconds → MM:SS ─────────────────────── */
  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /* ── Nav buttons ────────────────────────────────────── */
  vidPrevBtn.addEventListener('click', () => {
    if (currentVideoIndex > 0) switchVideo(currentVideoIndex - 1);
  });

  vidNextBtn.addEventListener('click', () => {
    if (currentVideoIndex < videoData.length - 1) switchVideo(currentVideoIndex + 1);
  });

  /* ── Keyboard: left/right arrows when Task 2 in view ─ */
  document.addEventListener('keydown', (e) => {
    const section = document.getElementById('task2');
    if (!section) return;
    const rect = section.getBoundingClientRect();
    if (rect.top > window.innerHeight || rect.bottom < 0) return;

    if (e.key === 'ArrowLeft'  && currentVideoIndex > 0)
      switchVideo(currentVideoIndex - 1);
    if (e.key === 'ArrowRight' && currentVideoIndex < videoData.length - 1)
      switchVideo(currentVideoIndex + 1);
  });

  /* ── Generate button ────────────────────────────────── */
  if (generateBtn) {
    generateBtn.addEventListener('click', generateAutoChapters);
    autoUrlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') generateAutoChapters();
    });
  }

  /* ── Init ───────────────────────────────────────────── */
  buildThumbs();
  renderChapters(0);

  // Expose for app.js to wire up after YouTube API loads
  window.chaptersModule = {
    onPlayerReady: window._chaptersOnPlayerReady,
    currentVideoIndex: () => currentVideoIndex,
    videoData,
  };
})();
