# Images

Drop generated images here. Filenames are referenced from `src/data/*.json`; if a
file is missing, the page shows the brand navy-gradient placeholder instead of a
broken image, so you can launch before every shot is ready.

Aim for a consistent look: **cold, blue-toned, cinematic, one warm light source**
(heat fighting the cold). Append to each prompt: *"photorealistic, high detail,
natural lighting, 16:9, no text, no watermark."*

| Filename | Used on | Prompt |
|---|---|---|
| `hero-frost-pipe.jpg` | Home hero | Cinematic photo of frost and ice crystals forming on a copper baseboard heating pipe inside a dim home, cold blue light from a frosted window, a single warm amber glow in the background suggesting a heat source fighting back. Shallow depth of field, moody, premium. |
| `burst-pipe.jpg` | Home — The Problem | Close-up of a burst copper heating pipe with ice and a small icicle at the split, water stain spreading on a white ceiling below, cold blue tones, dramatic and clean. Editorial. |
| `service-area-map.jpg` | Home + Service Area | Stylized topographic map illustration of Connecticut and the surrounding Northeast in deep navy and steel-blue with subtle frost texture and a glowing amber pin marking a home base. Clean, modern. |
| `shoreline-cottage-winter.jpg` | About | A beautiful Connecticut shoreline cottage closed up for winter, snow on the roof, no lights on, grey cold sky, slightly ominous quiet. Wide establishing shot, cold palette. |

### Optional extras (wire in if you want them)
- `refractometer.jpg` — technician's gloved hands holding a refractometer to the light, blurred boiler room behind. ("We test, we don't guess.")
- `manifold.jpg` — clean detail of a residential hydronic manifold, copper/brass fittings, faint glycol-pink fluid.

> Tip: generate the hero first, then prompt the rest with "same color grade and
> lighting as the previous image" so the set feels like one shoot.

After adding an image, no code change is needed if you keep the filename. To use a
different name, update the matching `image` / `mapImage` field in `src/data/`.
