/**
 * handwriting.js
 * Image preprocessing pipeline for HTML5 Canvas -> 28x28 normalized tensor input:
 * 1. Convert drawing to grayscale (ink vs white background)
 * 2. Remove background / noise
 * 3. Compute tight bounding box and crop around character
 * 4. Pad and center while maintaining aspect ratio
 * 5. Resize to 28x28
 * 6. Normalize pixel values to [0, 1] (white ink = 1.0 on black background = 0.0)
 */
(function (global) {
  'use strict';

  const MODEL_SIZE = 28;
  const TARGET_BOX = 20;

  /**
   * Checks if the canvas has meaningful ink and returns preprocessed 28x28 Float32Array
   * plus a simple visual hash so unchanged drawings are not re-processed.
   */
  function preprocessCanvas(sourceCanvas) {
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    if (!w || !h) return { hasInk: false };

    const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Step 1 & 2 & 3: Extract ink intensity (grayscale inversion) & tight bounding box
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    let inkPixels = 0;

    // Downsample scan step for speed on high-DPI canvases while keeping accuracy
    const inkMap = new Float32Array(w * h);

    for (let y = 0; y < h; y++) {
      const rowOffset = y * w;
      for (let x = 0; x < w; x++) {
        const i = (rowOffset + x) * 4;
        const a = data[i + 3];
        if (a < 20) continue;

        // Luminance of stroke against white canvas
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        // Alpha-weighted darkness
        const ink = Math.max(0, (1 - lum) * (a / 255));

        if (ink > 0.12) {
          inkMap[rowOffset + x] = ink;
          inkPixels++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    // Require minimum ink pixels to avoid accidental tiny taps
    if (maxX < minX || maxY < minY || inkPixels < 25) {
      return { hasInk: false };
    }

    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;

    // Ignore ultra-tiny accidental dots (< 10px in both dimensions)
    if (bw < 10 && bh < 10) {
      return { hasInk: false };
    }

    // Step 4 & 5: Maintain aspect ratio, fit into TARGET_BOX (20x20), center in 28x28
    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = bw;
    cropCanvas.height = bh;
    const cropCtx = cropCanvas.getContext('2d');
    const cropImg = cropCtx.createImageData(bw, bh);

    for (let y = 0; y < bh; y++) {
      for (let x = 0; x < bw; x++) {
        const val = Math.round(inkMap[(minY + y) * w + (minX + x)] * 255);
        const idx = (y * bw + x) * 4;
        cropImg.data[idx] = val;
        cropImg.data[idx + 1] = val;
        cropImg.data[idx + 2] = val;
        cropImg.data[idx + 3] = 255;
      }
    }
    cropCtx.putImageData(cropImg, 0, 0);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = MODEL_SIZE;
    outCanvas.height = MODEL_SIZE;
    const outCtx = outCanvas.getContext('2d', { willReadFrequently: true });
    outCtx.fillStyle = '#000000';
    outCtx.fillRect(0, 0, MODEL_SIZE, MODEL_SIZE);

    const scale = TARGET_BOX / Math.max(bw, bh);
    const drawW = Math.max(1, bw * scale);
    const drawH = Math.max(1, bh * scale);
    const offsetX = (MODEL_SIZE - drawW) / 2;
    const offsetY = (MODEL_SIZE - drawH) / 2;

    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';
    outCtx.drawImage(cropCanvas, 0, 0, bw, bh, offsetX, offsetY, drawW, drawH);

    // Step 6: Normalize pixel values [0, 1] & compute lightweight hash
    const outData = outCtx.getImageData(0, 0, MODEL_SIZE, MODEL_SIZE).data;
    const normalized = new Float32Array(MODEL_SIZE * MODEL_SIZE);
    let hash = 2166136261;

    for (let i = 0; i < MODEL_SIZE * MODEL_SIZE; i++) {
      const v = outData[i * 4] / 255;
      normalized[i] = v;
      const q = Math.round(v * 15);
      hash ^= q;
      hash = Math.imul(hash, 16777619);
    }

    return {
      hasInk: true,
      pixels: normalized,
      hash: (hash >>> 0).toString(16)
    };
  }

  global.MagicHandwriting = {
    MODEL_SIZE,
    preprocessCanvas
  };
})(window);
