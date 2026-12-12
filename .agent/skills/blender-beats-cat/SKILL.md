---
name: blender-beats-cat
description: Models an exact 2D-cel-shaded Japanese mochi cat matching the reference illustration (unified body/ears/paws/tail mesh, solid black white-rimmed eyes, pinch shape key, Beats headphones, and chopsticks) in Blender via MCP.
---

# Exact Reference Mochi Cat, Beats Headphones & Chopsticks Guidelines

## 1. Unified Mochi Silhouette (Zero Detached Seams)
- Clear all default objects (`Cube`, `Light`, `Camera`). Center at `(0, 0, 0)`, facing `-Y`, `+Z` up.
- **Single Unified Mesh (`CatBody`)**: Build the entire mochi cat silhouette—chubby rounded body, two small soft rounded triangular ears on top-left/top-right, two tiny stubby drip-like paws at the bottom, and the chubby rounded bilobed tail hanging at the bottom-right—as **ONE single continuous watertight manifold mesh** (sculpt/extrude or boolean-union + voxel-remesh + smooth + `Subdivision Surface` level 2).
- **Why Unified**: Applying a single inverted-hull `Solidify` outline (`thickness: 0.012`, `flip_normals: True`, `#1E1E1C`) to this single mesh produces one clean, continuous outer ink outline around the whole cat with zero black seams or internal artifacts around the ears, paws, or tail.
- **Mochi Pinch Shape Key (`PinchStretch`)**: Add a Blender Shape Key named `PinchStretch` on `CatBody` that smoothly pulls the top-crown vertices upward into a soft pointed mochi peak where the chopsticks pinch the head.

## 2. Exact Facial Features (No Moving Pupils)
- `EyesOpen`: Two solid pure-black circular discs (`#111111`) each surrounded by a thin off-white outer ring (`#EAE8DF`), placed cleanly `0.008` in front of the lower-middle face surface so they never clip or Z-fight. Do NOT create separate sliding pupil meshes.
- `EyesClosed`: Two cute curved dark-ink closed-eye arcs (`︶ ︶` or `> <`) in `#1E1E1C` at the exact same offset (`0.008`) for blinking, petting, and lift reactions.
- `Blush`: Two soft coral-pink oval cheek patches (`#E89B93`) flush on the cheeks.
- `NoseMouth` & `Whiskers`: One tiny upside-down Y/caret (`人`) centered just below the eyes, plus two delicate thin curved black whisker lines (`#1E1E1C`) extending outward past each cheek silhouette.

## 3. Beats Headphones & Interactive Chopsticks
- `Headphones` (`LeftEarcup`, `RightEarcup`): Sleek minimalist matte Beats-style over-ear headphones hugging the head cleanly when music plays (hidden in Chopstick mode).
- `Chopsticks`: Two long, slightly tapered minimalist bamboo-grey rods (`#B8B5A8` with thin `#1E1E1C` ink outline) entering diagonally at ~32 degrees from the upper-right so their tips pinch the top crown of `CatBody`.
- Materials: Flat matte toon colors (`Roughness: 1.0`, `Specular: 0.0`) with warm light stone-grey top (`#D5D3C7`) and warm taupe lower shadow (`#9B8D76`). Apply transforms and export binary GLB to `models/cat_beats.glb`.