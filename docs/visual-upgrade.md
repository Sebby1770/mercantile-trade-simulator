# Elderwood visual upgrade

The browser game remains a static Three.js application. No Unity project conversion or Supabase service is required for this visual update.

## Changes

- Shared, articulated models for deer, sheep, rabbits and chickens, with eyes, ears, feet, wool, antlers and feather detail. Chickens now have two legs. Wildlife grazes, pecks, hops and twitches its ears.
- Villagers have shaped faces, blinking eyes, layered clothes, collars, boots and profession accessories. Frostwatch villagers wear winter clothing.
- Grey and frost wolves have canine muzzles, cheek shapes, shoulder fur, paws and articulated heads and tails, with a diagonal walking gait.
- Procedural oak, birch, pine, snow pine and willow models use wind animation and matching shadow deformation. Existing placement and road collision rules are preserved.
- Plaster, wood, roof, cobblestone and terrain surfaces use procedural texture detail and normal maps.
- Sun and moon lighting, changing sky reflections, biome haze, river ripples and lanterns share the day/night cycle. Bloom, water highlights and the starter staff's glow are restrained to preserve detail.
- Fire, ice, nature and arcane projectiles have different silhouettes. Particle shapes distinguish embers, crystal shards and sparks. Translucent spell shells emphasize their edges, and lightning has a broader coloured corona.
- High uses bloom and colour grading. Ultra adds contact shading; Low renders directly. Quality changes dispose their old rendering resources.

## Verification

- `npm test`: 123 tests passed, including model animation, shared geometry, day/night values and cleanup after repeated spell volleys.
- `npm run build`: succeeded. `dist/` contains the static game.
- Browser: resumed a Wizard journey in Eldermere, inspected the updated world and changed High → Ultra → High without console errors.
- Close-up browser review covered wildlife, villagers, wolves and magic across Low, High and Ultra.
- `git diff --check`: passed.

For a repeatable model review, serve the repository root with `python3 -m http.server 4174 --bind 127.0.0.1` and open `http://127.0.0.1:4174/scripts/visual-review.html`. The review uses the actual game models and effects; it is outside `web/` and is not shipped by the build script.

This release also preserves the integrated weapon expansion and spell-tome gameplay improvements. Production builds are published from GitHub to https://mercantile-trade-simulator.vercel.app/ through the existing Vercel project.
