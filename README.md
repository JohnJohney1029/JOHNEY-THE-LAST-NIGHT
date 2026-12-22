# JOHNEY: THE LAST NIGHT

A starter 3D browser game built with Three.js and Vite.

## Where to put your existing 3D files

Copy your existing FBX files into these exact locations:

```text
JOHNEY-THE-LAST-NIGHT/
├── assets/
│   ├── characters/
│   │   └── Survival_Character.fbx
│   └── environments/
│       └── Sydney_City Skyline.fbx
├── index.html
├── style.css
├── package.json
└── src/
    └── main.js
```

**Important:** Keep the file names exactly the same, including spaces and capital letters. The FBX files are not included in this ZIP because you already have them.

## Run on your PC

1. Install Node.js (LTS) from https://nodejs.org/
2. Extract this ZIP.
3. Copy the character and city FBX files into the folders above.
4. Open a terminal inside the extracted project folder.
5. Run:

```bash
npm install
npm run dev
```

6. Open the local address printed in the terminal (usually `http://localhost:5173`).

## Upload to GitHub

Upload the contents of this project folder into your existing `JOHNEY-THE-LAST-NIGHT` repository. Keep the `assets` folder and its two FBX files in the paths shown above.

## Controls

- W / A / S / D or arrow keys: Move
- Shift: Run
- Hold left mouse button and move mouse: Rotate camera

## Notes

This is the first playable foundation, not the complete game yet. FBX models can need scale, rotation, and animation adjustments depending on how they were exported. Those settings are in `src/main.js` under `SETTINGS`.
