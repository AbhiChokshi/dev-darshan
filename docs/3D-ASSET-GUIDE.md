# 3D Murti Asset Specification (`.glb`) & Classical Iconography Guide

Dev Darshan renders **real sculpted temple murtis** first (`media/deities/<id>.glb`), and falls back to dignified high-resolution classical portrait plates (`media/deities/<id>/portrait-3d.jpg` / `.png` / `.webp`) mounted inside the sculpted 3D temple arch stage — **never** sphere-and-cone cartoon heads.

## Drop-In `.glb` Locations
Place any Blender-, Tripo-, or Meshy-exported `.glb` (optionally Draco- or meshopt-compressed) at:
- `media/deities/<id>.glb` (built-in) or `<deityCorner.customMediaFolder>/<id>.glb` (user override).

## Expected Animation Clips (`AnimationMixer`)
- `idle` — calm breathing, gentle cloth/flame poise (looped).
- `bless_abhaya` — raises right palm into Abhaya Mudra (played once for `MATA_GRACE` & `SERENE_BLESSING`, and on clean build exit `0`).
- `accept_offering` — reverent nod / acceptance toward the brass thali (played once).
- `playful_leela` — strictly ONLY for `PLAYFUL_LEELA` deities (`ganesh-bhagwan`, `hanuman-ji`, `shri-krishna`, `balram-ji`, `vaman-bhagwan`). Code enforces a hard guard preventing `playful_leela` from ever playing on any Mata / Devi.

## Optimizing `.glb` Offline (`threejs-asset-pipeline`)
```bash
npx @gltf-transform/cli optimize input.glb media/deities/<id>.glb --compress meshopt --texture-compress webp --texture-size 1024
# Or Draco geometry compression (offline WASM decoder is bundled in media/vendor/three/libs/draco/gltf/):
npx @gltf-transform/cli optimize input.glb media/deities/<id>.glb --compress draco --texture-compress webp --texture-size 1024
```

## Classical Temple Iconography Standards (Top 10 Active)
1. **Ganesh Bhagwan (`ganesh-bhagwan`)** — `PLAYFUL_LEELA`, karanda mukut, vamavarti trunk, ekadanta, Abhaya/modak, Mushak.
2. **Shiv Bhagwan (`shiv-bhagwan`)** — `SERENE_BLESSING`, karpura-gaura finish, tripundra + third eye, tall jata with silver crescent moon AND flowing Ganga stream, Vasuki Nag coiled around neck, rudraksha malas, trishul + damru, tiger-skin drape, Nandi beside pedestal.
3. **Shri Krishna (`shri-krishna`)** — `PLAYFUL_LEELA`, peacock-cloud blue, morpankh mukut, bamboo bansuri, vaijayanti garland, makhan matki & Kamadhenu.
4. **Hanuman Ji (`hanuman-ji`)** — `PLAYFUL_LEELA`, **strong dignified vanara facial structure** (defined brow ridge, calm resolute eyes, respectful jawline — never baby/cartoon distortion), matte **sindoor-vermilion** finish, ornate gold **kirita mukut**, heavy round ear **kundalas**, sacred **janeu** thread, **red-gold silk dhoti**, and a detailed **ribbed golden gada** resting on his shoulder.
5. **Shri Ram (`shri-ram`)** — `SERENE_BLESSING`, sky-blue, Ayodhya kirita mukut, urdhva pundra, Kodanda bow & quiver, Abhaya palm, Garuda.
6. **Shri Vishnu (`shri-vishnu`)** — `SERENE_BLESSING`, 4 arms, megha-shyam blue, pitambara silk, Sudarshana chakra, Panchajanya shankh, Kaumodaki gada, Abhaya palm, Garuda.
7. **Lakshmi Mata (`lakshmi-mata`)** — `MATA_GRACE`, 4 arms, molten gold, red-gold zari saree, twin pink lotuses, Abhaya & Varada showering gold coins, Uluka.
8. **Durga Mata (`durga-mata`)** — `MATA_GRACE`, 4 arms, crimson zari saree, crescent mukut, trishul, chakra, shankh, Abhaya palm, majestic Simha.
9. **Saraswati Mata (`saraswati-mata`)** — `MATA_GRACE`, 4 arms, ivory-white gold-border saree, kacchapi veena, scripture & sphatika mala, Hamsa.
10. **Kartikeya (`kartikeya-murugan`)** — `SERENE_BLESSING`, golden-bronze, vibhuti, radiant Vel spear, fanned Mayura.

*(Deities #11–#56 remain fully preserved in `data/deities.js` with `active: false` — flip `TOP_10_ORDER` as each classical `.glb` or portrait plate is added.)*
