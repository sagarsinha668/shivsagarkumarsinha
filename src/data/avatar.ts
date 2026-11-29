// Hero avatar frame sequence from the turn-around video: f00 looks left .. last looks right (scripts/avatar_frames.py)
const mods = import.meta.glob<{ default: ImageMetadata }>('../assets/avatar/f*.webp', { eager: true });
export const frames = Object.keys(mods).sort().map((k) => mods[k].default);
// Looking straight at the camera: shown before any interaction, and when the cursor is mid-screen
export const REST = 17;
