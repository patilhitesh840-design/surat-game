# Surat City Rider

A browser-based 3D open-world driving prototype set in a stylized Surat-inspired city. Choose Bike or City Bus and explore using keyboard or touch controls.

## Requirements
- Node.js 18+ (Node.js 20 LTS recommended)
- VS Code (recommended)
- Internet connection for first dependency install and Google Fonts

## Run on Windows 11
1. Extract the ZIP.
2. Open the extracted `surat-city-rider` folder in VS Code.
3. Open Terminal > New Terminal.
4. Confirm you are in the folder containing `package.json`:
   ```powershell
   dir
   ```
5. Install packages:
   ```powershell
   npm install
   ```
6. Start development server:
   ```powershell
   npm run dev
   ```
7. Open the Local URL printed by Vite, usually `http://localhost:5173`.

## Controls
- W / Up Arrow: accelerate
- S / Down Arrow: brake
- A / Left Arrow: steer left
- D / Right Arrow: steer right
- Space: horn
- Esc: return to vehicle selection
- Mobile: on-screen left/right, go, brake and horn buttons

## Build for deployment
```powershell
npm run build
npm run preview
```
Upload the generated `dist` folder to Vercel or connect the GitHub repository to Vercel.

## Project structure
```text
surat-city-rider/
├── index.html
├── package.json
├── README.md
└── src/
    ├── main.js
    └── style.css
```

## Important prototype notes
- This version uses procedural Three.js geometry, not licensed real-world 3D assets.
- The city is a stylized, explorable Surat-inspired grid with landmark labels. It is not a geographically accurate road map.
- Vehicle physics, traffic AI, missions, save data, multiplayer and realistic collision simulation are future development milestones.
- For a production release, add optimized GLB vehicle/building assets, real road data, traffic pathfinding, audio assets, mobile performance profiling and accessibility testing.
