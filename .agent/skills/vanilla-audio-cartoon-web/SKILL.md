---
name: vanilla-audio-cartoon-web
description: Builds the MochiBeats Japanese-minimalist Vanilla Three.js audio companion with quick-recover petting, 5-tap dizzy reaction, chopstick lifting, live Lo-Fi Web Audio filters, customizable floor props, and Audius Public API streaming.
---

# MochiBeats Interactive Web & Audio Rules

## 1. Pure Vanilla & Cel-Shaded Three.js
- Use only `index.html`, `style.css`, and `main.js` inside `Headphone/` via `<script type="importmap">` for Three.js (`0.170.0`).
- Render `models/cat_beats.glb` with `THREE.MeshToonMaterial` using a crisp 2-step `DataTexture` gradient map (`NearestFilter`) and thin `#1E1E1C` ink outlines.
- **No Pupil Shifting**: Never translate eye meshes independently; gently tilt the cat toward the cursor when idle.

## 2. Expressive Cat Reactions (Quick Pet Recovery, Dizzy Tap & Closed-Eye Groove)
- **Always Closed Eyes During Playback**: Whenever any audio (uploaded file, demo beat, or Audius stream) is playing, keep `EyesClosed` visible and `EyesOpen`/`EyesDizzy` hidden continuously. Return to `EyesOpen` (with natural idle blinks) when paused.
- **Quick Petting Recovery**: Clicking or rubbing `CatBody` squishes the cat, shows `EyesClosed` + `Blush`, and spawns floating ink hearts (`♡`). Keep recovery snappy: return to `EyesOpen` and hide `Blush` within **500ms** after petting stops.
- **5-Tap Dizzy Reaction (`@ @`)**: Detect 5 rapid clicks/taps on `CatBody` within `1.2 seconds`. Trigger a **3-second dizzy state**: show `EyesDizzy` (`@ @`), wobble the cat in a woozy circular head-swirl with Hooke's law spring damping, and float tiny ink spirals/stars above its head before returning to normal.
- **Interactive Chopstick Mode (When Paused)**: Keep the `Chopstick` toggle pill in the top-left HUD when paused so users can drag, lift, and stretch the mochi cat (`PinchStretch` morph + shrinking floor shadow + spring drop physics).

## 3. Audio Engine: Audius Public API, Live Lo-Fi Filters & Ambient Mixer
- **Audius Public API Integration**: Inside the top-left **Music Note** popover, alongside the 2 built-in procedural Web Audio Lo-Fi demo beats, provide a clean search input and quick genre pills (`Lo-Fi`, `Chill`, `Jazz`, `Anime`) querying `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(q)}&app_name=MochiBeats`. Clicking any result streams `https://api.audius.co/v1/tracks/${track.id}/stream?app_name=MochiBeats` with `audio.crossOrigin = 'anonymous'` directly through the Web Audio `AnalyserNode` and displays the track title & artist in the bottom dock.
- **Live Lo-Fi Audio Filters (Inside Ambient Mixer Popover)**: Add two simple tactile toggle pills above the Rain and Vinyl Crackle sliders:
  1. **`Under Blanket`**: Routes audio through a `BiquadFilterNode` (`type = 'lowpass'`, `frequency = 480Hz`, `Q = 1.2`) for a warm muffled bedroom vibe.
  2. **`Dreamy / Slowed`**: Smoothly sets `playbackRate = 0.88` (`preservesPitch = false`) and blends in a warm procedural impulse-response `ConvolverNode` reverb tail.

## 4. Customizable Floor Props & Tactile Washi-Paper UI
- **Minimal Floor Props**: Toggle visibility of `PropMatcha` (animating `MatchaSteam` gently with audio frequencies), `PropCactus`, `PropDango`, or `None`. Auto-match a default prop when switching between the 6 muted background themes, AND expose a **Floor Prop** selector with **Left (`←`) / Right (`→`) arrow buttons** inside the **Customizer** popover (alongside Cat Fur, Beats Headphones, and Background Theme).
- **Clean Japanese Minimalist UI (Muji / Teenage Engineering Style)**:
  - Translucent washi-paper panels (`rgba(255, 255, 255, 0.55)`, `backdrop-filter: blur(14px)`), `1.25px solid #1E1E1C` ink borders, `'Plus Jakarta Sans'` & `'Space Mono'` fonts, **no** cat status text badge, single Play/Pause toggle button in the bottom dock, and subtle bottom-left GitHub link (`gorbekhan01` -> `https://github.com/gorbekhan01`).