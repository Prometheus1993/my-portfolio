# Codex task: 3D printer for Workspace OS

Owner: Jesus (runs Codex with Blender). Consumer: `src/components/workspace/` (React Three Fiber, three.js).
Replaces the obsolete `codex-3d-monogram.md`.

## What
A small desktop FDM 3D printer (bed-slinger style, generic, NO brand logos or names) that sits on the Workspace OS desktop.
On its print bed stands a thin printed panel shaped like a browser window (rounded rectangle with a small top bar
and three tiny dots), as if the printer just printed a website.

## Look
- Calm, premium, low-poly but clean: bevelled edges, matte dark graphite frame, brushed-metal rails, black PEI-style bed.
- One small warm accent allowed: the hotend/nozzle tip may glow amber `#f2a65a` (nothing else amber).
- The printed panel: light neutral (bone/off-white PLA) with faint horizontal layer lines (normal/bump map, baked).
- Should read clearly at ~260x260 px on screen, three-quarter front view.

## Technical requirements (important, the code animates these parts)
- Separate, clearly named objects (names exactly):
  - `Frame` (static body)
  - `Gantry` (the X-axis beam that moves up in Z while printing)
  - `PrintHead` (nozzle/hotend carriage; child of or positioned on Gantry; moves left-right in X)
  - `Bed` (print bed; moves forward-back in Y)
  - `PrintPanel` (the browser-window shaped print on the bed; child of Bed)
  - `PrintScreen` (a flat quad on the front face of PrintPanel, slightly offset, with its OWN material named `ScreenMaterial` and proper 0..1 UVs; the website screenshot texture is applied to it in code)
- Origin of the whole model at the bottom centre; +Y up in Blender export settings for glTF (Y-up), facing +Z.
- Put the origin of `PrintPanel` at its bottom edge (the code reveals it bottom-to-top by scaling/clipping).
- Max ~20k triangles total. Textures max 1024x1024, baked. No lights or cameras in the file.
- Export: `printer.glb`, Draco or meshopt compressed, **max 700 KB**.
- Also render one still `printer.png`, 1024x1024, transparent background, same three-quarter view, panel fully printed (mobile and reduced-motion fallback).

## Deliver to
`public/models/printer.glb` and `public/models/printer.png` on branch `workspace-os`. Touch no other files.

## Done when
Both files exist, GLB ≤ 700 KB, it opens without errors in https://gltf-viewer.donmccurdy.com, and the six object names above are present in the scene hierarchy.
