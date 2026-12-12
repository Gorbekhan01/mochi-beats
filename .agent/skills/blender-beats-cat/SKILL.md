---
name: blender-beats-cat
description: Models the 2D-cel-shaded Japanese mochi cat (unified body/ears/paws/rear-tail mesh, open/closed/dizzy eyes, pinch shape key, Beats headphones, chopsticks) plus minimal customizable floor props in Blender via MCP.
---

# Mochi Cat, Beats Headphones, Chopsticks & Floor Props Guidelines

## 1. Unified Mochi Silhouette (Zero Detached Seams)
- Clear all default objects (`Cube`, `Light`, `Camera`). Center at `(0, 0, 0)`, facing `-Y`, `+Z` up.
- **Single Unified Mesh (`CatBody`)**: Build the entire mochi cat silhouette—chubby rounded body, two small soft rounded triangular ears, two tiny stubby bottom paws, and the rounded bilobed tail attached to the **lower back (`+Y` side)** rather than hanging underneath (`-Z`) the belly—as **ONE single unified watertight manifold mesh** (`Subdivision Surface` level 2) before applying a single thin outer inverted-hull `Solidify` outline (`thickness: 0.012`, `flip_normals: True`, `#1E1E1C`) so there are zero black seams around the ears or tail, while keeping the bottom belly curve smooth from the front.
- **Elastic Pinch Morph (`PinchStretch`)**: Add a Shape Key named `PinchStretch` on `CatBody` pulling the top-crown vertices upward into a soft mochi peak where the chopsticks pinch it.

## 2. Facial Expressions (Zero Sliding Pupils)
Create three distinct named eye states positioned cleanly `0.008` in front of the lower-middle face surface (never create separate sliding pupil meshes):
- `EyesOpen`: Two solid pure-black circular discs (`#111111`) each surrounded by a thin off-white outer ring (`#EAE8DF`).
- `EyesClosed`: Two cute curved happy closed-eye arcs (`︶ ︶`) in `#1E1E1C` at the exact same offset (`0.008`).
- `EyesDizzy`: Two cute spiral swirl eyes (`@ @`) crafted from thin dark-ink spiral curves/tubes (`#1E1E1C`) at the exact same offset (`0.008`) for the 5-tap dizzy reaction.
- `Blush`: Two soft coral-pink oval cheek patches (`#E89B93`) flush on the cheeks.
- `NoseMouth` & `Whiskers`: Tiny upside-down Y nose-mouth (`人`) and two thin curved black whisker lines (`#1E1E1C`) per side.

## 3. Headphones, Chopsticks & Minimal Floor Props
- `Headphones` (`LeftEarcup`, `RightEarcup`): Sleek minimalist matte Beats-style over-ear headphones hugging the head cleanly when music plays.
- `Chopsticks`: Two long tapered bamboo-grey rods (`#B8B5A8` with thin `#1E1E1C` ink outline) entering diagonally from upper-right to pinch the top crown of `CatBody`.
- **Minimal Floor Props** (placed close beside the cat's shadow on the floor plane at `(0.60, 0.1, 0)`, each with flat 2-tone cel shading and thin `#1E1E1C` ink outlines):
  - `PropMatcha`: A small ceramic Japanese matcha teacup (`#8FA889` / `#6E8768`) with two delicate wavy ink steam wisps (`MatchaSteam`) rising above it.
  - `PropCactus`: A tiny rounded ribbed cactus (`#7D9B76`) inside a mini terracotta pot (`#C4836A`).
  - `PropDango`: A small minimal plate holding a skewer of three pastel hanami dango balls (pink `#E8A5B0`, white `#F2EFE9`, green `#9BB58E`), rotated ~`40°` around the vertical `+Z` axis so the skewer and dango balls are clearly visible from the side.
- Apply all transforms and export binary GLB to `models/cat_beats.glb`.