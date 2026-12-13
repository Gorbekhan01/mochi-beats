### MOCHI BEATS!
# MochiBeats

A cozy, Japanese-minimalist 3D Lo-Fi companion built for the web. Play your favorite tracks, search live streams on Audius, tweak real-time Lo-Fi audio filters, and hang out with a cel-shaded mochi cat on your desk.

![MochiBeats Preview](./assets/preview.png)

## Features

- **Interactive 3D Mochi Cat**: Custom Blender model rendered with 2-tone cel shading and ink outlines. Pet the cat to make it blush, tap rapidly 5 times to make it dizzy (`@ @`), or switch to Chopstick mode while paused to pick it up and stretch it.
- **Music & Audius Streaming**: Upload your own audio files, listen to built-in procedural Lo-Fi loops, or search and stream tracks directly from the Audius Public API with no API key required.
- **Live Lo-Fi Filters & Ambient Mixer**:
  - **Under Blanket**: Warm low-pass filter that muffles the audio like music playing from another room.
  - **Dreamy / Slowed**: Drops playback speed (`0.88x`) and blends in a soft procedural reverb.
  - **Ambient Layers**: Mix in rain and vinyl crackle independently.
- **Desk Customization**: Switch between 6 muted Japanese background palettes, customize fur and headphone colors, and place minimal floor props beside the cat (a matcha cup with audio-reactive steam, a mini cactus, or a dango plate).
- **Postcard Snapshot Export**: Capture the current scene and download a high-resolution Japanese postcard PNG stamped with the active track info.

## Tech Stack

- **3D & Shaders**: Three.js (`MeshToonMaterial` + inverted-hull ink outlines)
- **3D Modeling**: Blender (exported to binary `.glb`)
- **Audio Engine**: Native Web Audio API (`AnalyserNode`, `BiquadFilterNode`, `ConvolverNode`, procedural noise)
- **Streaming**: Audius Public API
- **Frontend**: Vanilla HTML, CSS, and ES Modules (zero build step)

## Running Locally

Because browsers block loading `.glb` models and ES modules over `file://`, serve the folder with any lightweight local HTTP server:

```bash
# Using Python
python3 -m http.server 8080

# Or using Node
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Project Structure

```text
├── index.html          # Layout, HUD controls, and Three.js import map
├── style.css           # Washi-paper translucent UI styling
├── main.js             # Three.js scene, cat physics/interactions, Web Audio & Audius engine
├── assets/
│   └── preview.png     # Screenshot / postcard preview
├── models/
│   └── cat_beats.glb   # Cel-shaded mochi cat, headphones, chopsticks, and floor props
└── svg/
    └── mark.svg        # Postcard brand mark
```

## Author

Made by [@gorbekhan01](https://github.com/gorbekhan01)