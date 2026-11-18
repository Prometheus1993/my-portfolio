# Codex task: 3D "JO" monogram for Workspace OS

Owner: Jesus (runs Codex with Blender). Consumer: `src/components/workspace/` (React Three Fiber).

## What
One 3D object that floats on the Workspace OS desktop as its signature: a "JO" monogram (Jesus O.Bulan),
styled as if it were 3D-printed (his hobby).

## Look
- Matte graphite / dark grey, like PLA filament. Faint horizontal layer lines (normal or bump map, not geometry).
- One thin warm edge or inlay in amber `#f2a65a` is allowed, nothing more (amber is the site's single accent).
- Chunky, slightly rounded/bevelled letters, readable from the front and at a 30 degree angle.
- Calm and premium. No neon, no glossy chrome, no logo of any existing brand.

## Technical requirements
- Export: `jo-monogram.glb` (glTF binary), Draco or meshopt compressed, **max 500 KB** including textures.
- Max ~15k triangles. Textures max 1024x1024, baked where possible.
- Origin at the visual centre, facing +Z, real-world scale ~1 unit tall. Apply all transforms.
- No lights or cameras in the file.
- Also render one still: `jo-monogram.png`, 1024x1024, transparent background, three-quarter view (used as poster/fallback for mobile and reduced motion).

## Deliver to
`public/models/jo-monogram.glb` and `public/models/jo-monogram.png` on branch `workspace-os`. Do not touch other files.

## Done when
Both files exist, the GLB is ≤ 500 KB, and it opens in https://gltf-viewer.donmccurdy.com without errors.
