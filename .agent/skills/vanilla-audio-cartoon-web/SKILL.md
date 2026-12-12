---
name: vanilla-audio-cartoon-web
description: Builds a tactile Japanese-minimalist Vanilla Three.js audio companion with closed-eye music grooving, chopstick physics, preset-tracks music icon popover, and arrow-navigable theme customizer.
---

# Interactive Lo-Fi Cat Companion Web & UI Rules

## 1. Pure Vanilla & Cel-Shaded Three.js
- Use only `index.html`, `style.css`, and `main.js` inside `Headphone/` using `<script type="importmap">` for Three.js (`0.170.0`).
- Render `models/cat_beats.glb` with `THREE.MeshToonMaterial` using a crisp 2-step `DataTexture` gradient map (`NearestFilter`) and thin dark-ink outlines.
- **No Pupil Shifting**: Never translate eye/pupil meshes independently; gently tilt the cat toward the cursor when idle.

## 2. Eye States & Chopstick Interaction
- **Always Closed Eyes During Playback**: Whenever any audio (uploaded file or built-in demo track) is actively playing, keep `EyesClosed` visible and `EyesOpen` hidden continuously for the entire duration of playback. Only show `EyesOpen` (with natural periodic blinks) when music is paused/stopped (and not being petted or lifted).
- **Interactive Chopstick Mode (When Paused)**: Keep the `Chopstick` toggle button in the top-left HUD when paused/stopped so users can drag, lift, and stretch the mochi cat upward/sideways (`PinchStretch` morph + shrinking floor shadow + spring drop physics). Automatically retract chopsticks and show `Headphones` when music plays.

## 3. Minimal Tactile Washi-Paper UI (Muji / Teenage Engineering Style)
- **No Mood Status Text**: Do NOT display any cat mood/status text badge (`vibing`, `sleepy`, `purring`, `pinched`) anywhere in the UI.
- **Top-Left HUD**: Keep only two clean controls:
  1. A **Music Note Icon Button** (custom thin-stroke SVG) that toggles a sleek floating washi-paper popover listing the built-in default Lo-Fi tracks for one-click playback.
  2. The **`Chopstick`** toggle pill button (active when paused).
- **Top-Right HUD & Enhanced Customizer Popover**:
  - Keep circular icon buttons for **Customizer** (Palette SVG) and **Ambient Mixer** (Rain/Vinyl sliders).
  - Inside the **Customizer** popover, include three clearly visible sections: **Cat Fur**, **Beats Headphones**, and **Background Theme**.
  - Style the **Background Theme** control prominently with a live color swatch preview, active theme name, and tactile **Left (`←`) / Right (`→`) arrow buttons** so users can step backward and forward through all 6 muted Japanese illustration themes anytime (in addition to auto-randomizing on new track load).
- **Bottom Player Dock**: Compact washi-paper pill dock with upload trigger, Previous/Play-Pause/Next SVG buttons, marquee track title, tabular timestamps, and scrubbable progress bar.