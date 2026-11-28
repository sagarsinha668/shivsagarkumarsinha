// One-off: builds the hero 3D-face assets from src/assets/me/smile.webp, fully offline after first model download.
//   npm i --no-save @huggingface/transformers   (models: Xenova/modnet, onnx-community/depth-anything-v2-small)
//   node scripts/face.mjs
// Writes src/assets/me/face.webp (RGBA cutout) and src/assets/me/face-depth.webp (near = white).
import sharp from 'sharp';
import { AutoModel, AutoProcessor, RawImage, pipeline } from '@huggingface/transformers';

const SRC = 'src/assets/me/smile.webp';
const crop = { left: 100, top: 0, width: 1100, height: 1375 }; // 4:5, head + shoulders
const W = 880, H = 1100;

const { data: rgb } = await sharp(SRC).extract(crop).resize(W, H).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const image = new RawImage(new Uint8ClampedArray(rgb), W, H, 3);

// 1. Portrait matte (MODNet)
const processor = await AutoProcessor.from_pretrained('Xenova/modnet');
const model = await AutoModel.from_pretrained('Xenova/modnet', { dtype: 'fp32' });
const { pixel_values } = await processor(image);
const { output } = await model({ input: pixel_values });
const matte = (await RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(W, H)).data;

// 2. Depth (Depth Anything V2 small)
const estimate = await pipeline('depth-estimation', 'onnx-community/depth-anything-v2-small', { dtype: 'fp32' });
const { depth } = await estimate(image);
const d = (await depth.resize(W, H)).data;

// Cutout: RGB + matte as alpha
const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  rgba[i * 4] = rgb[i * 3]; rgba[i * 4 + 1] = rgb[i * 3 + 1]; rgba[i * 4 + 2] = rgb[i * 3 + 2];
  rgba[i * 4 + 3] = matte[i];
}
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 84, alphaQuality: 90 }).toFile('src/assets/me/face.webp');

// Depth: keep only the person, renormalise inside the matte, soften for a smooth mesh
let lo = 255, hi = 0;
for (let i = 0; i < W * H; i++) if (matte[i] > 128) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); }
const dm = Buffer.alloc(W * H);
for (let i = 0; i < W * H; i++) dm[i] = Math.round(((d[i] - lo) / Math.max(1, hi - lo)) * 255 * (matte[i] / 255));
await sharp(dm, { raw: { width: W, height: H, channels: 1 } }).resize(W / 2, H / 2).blur(1.5).webp({ lossless: true }).toFile('src/assets/me/face-depth.webp');

console.log('done', { lo, hi });
