# Frontend Internship Assignment

**Stack:** HTML · CSS · Vanilla JavaScript · YouTube IFrame API  
**No external libraries or frameworks used.**

---

## Project Structure

```
frontend-assignment/
├── index.html          ← Single-page dummy website (all 3 tasks)
├── css/
│   └── style.css       ← All styles, responsive, theme variables
├── js/
│   ├── app.js          ← YouTube IFrame API bootstrapper
│   ├── carousel.js     ← Task 1 – Exclusive Privileges carousel
│   ├── chapters.js     ← Task 2 – Video chapters + auto-generator
│   └── leadform.js     ← Task 3 – 6-second lead capture form
└── assets/             ← (reserved for images if needed)
```

---

## How to Run

1. **Double-click `index.html`** — opens in any modern browser.  
   _YouTube players require an internet connection._

2. Or use VS Code Live Server:
   - Install "Live Server" extension
   - Right-click `index.html` → **Open with Live Server**

---

## Task Breakdown

### Task 1 – Exclusive Privileges (ICICI Clone)

- Pixel-perfect replica of the ICICI Bank "Exclusive Privileges" carousel
- Cream background, white rounded cards, ICICI orange typography
- Partner brands: BookMyShow, Apple, ixigo, Swiggy, EaseMyTrip, Croma
- **Carousel logic** (`carousel.js`):
  - `transform: translateX` for smooth sliding (no scroll reflow)
  - Responsive: 3 cards on desktop, 2 on tablet, 1 on mobile
  - Prev/Next buttons with disabled states
  - Animated dots with active pill indicator
  - Keyboard (← →) and touch/swipe support

### Task 2 – Video Chapters System

- 3-video carousel with thumbnail nav bar (keyboard + click)
- YouTube IFrame player loads selected video
- Chapter list panel — click any chapter → `player.seekTo(seconds)`
- **Active chapter highlights** in real-time as video plays
- **Auto Chapter Generator**:
  - Accepts any YouTube URL, extracts video ID
  - If it matches one of the 3 known videos → uses curated chapters
  - Otherwise → deterministic mock chapters (seeded by video ID)
  - Includes production architecture note in UI

**Production auto-generation approach:**
```
URL → server → youtube-transcript-api/Whisper → transcript
transcript → NLP topic segmentation (TextTiling / LDA / GPT)
→ chapter timestamps + titles → returned to client
```
Client-side JS alone cannot access transcripts due to CORS + YouTube API restrictions.

### Task 3 – Lead Capture on Video

- Video plays; **cumulative watch time** is tracked (not wall-clock)
- Why cumulative? Ensures form shows after 6 real viewed seconds, not just 6 elapsed seconds (handles pause/buffer correctly)
- At 6s → overlay fades in + form card scales up (`cubic-bezier` spring)
- Form fields: Name, Email, Phone — all validated before submit
- **Success state** → video resumes after 1s
- **localStorage key** prevents repeat popup on page revisit
- Close (×) button dismisses permanently for the session

---

## Bonus Features Implemented

| Feature | Status |
|---|---|
| Watch progress indicator (0–6s bar) | ✅ |
| localStorage remember submission | ✅ |
| Active chapter highlight (real-time) | ✅ |
| Keyboard ← → for both carousels | ✅ |
| Touch/swipe on Task 1 carousel | ✅ |
| Responsive across mobile/tablet/desktop | ✅ |
| `prefers-reduced-motion` respected | ✅ |

---

## Architecture Decisions

| Decision | Reason |
|---|---|
| `transform: translateX` for carousel | No layout reflow, GPU-composited, smoother than `scrollLeft` |
| `setInterval` polling for watch time | YouTube IFrame API has no native "time elapsed" event |
| Cumulative delta tracking vs `setTimeout(6000)` | Accurately measures real watch time, not wall-clock time |
| Predefined chapters for 3 videos | YouTube Data API doesn't expose chapter data client-side; server-side transcript + NLP needed in production |
| Single `onYouTubeIframeAPIReady` | API fires the callback once; `app.js` owns it and delegates to modules |
| CSS custom properties (`var(--*)`) | Single source of truth for colors/spacing; easy to theme |
