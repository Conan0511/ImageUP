# ImageUP — 1-Click AI Photo & Face Enhancer

A minimalist, **Remini & Citrus-inspired 1-click photo enhancer** with **zero sidebar clutter**. Upload or drop a photo, click **Enhance**, slide **Before / After**, and click **Download HD**.

## Built-In Local Neural WebGL2 Engine (Free, Offline, Sub-Second)

Runs directly on your browser's GPU—no API key required:

1. **Auto Noise Estimation + Circular YCbCr SmartDeNoise** (inspired by [`BrutPitt/glslSmartDeNoise`](https://github.com/BrutPitt/glslSmartDeNoise), BSD-2-Clause) — removes ISO grain and color blotches while preserving fine textures.
2. **Real Pre-Trained 2× Neural CNN Super-Resolution on WebGL2** (powered by [`@websr/webgl`](https://github.com/sb2702/websr-webgl) & [`sb2702/websr`](https://github.com/sb2702/websr) `websr/cnn-m` / `cnn-s`, MIT License, Anime4K architecture) — runs convolutional neural network layers directly in WebGL2 fragment shaders, with automatic fallback to **AMD FidelityFX FSR 1.0 EASU**.
3. **Sobel Edge-Gated AMD RCAS + Retinex Local Contrast + Auto Tone** — sharpens real edges without re-amplifying noise or creating halos.

## Optional Cloud Pro AI (Remini / Topaz Grade — Inside `⚙️` Settings)

Add a **Replicate** or **fal.ai** API key in `.env` or the top-right `⚙️` Settings drawer to automatically unlock 2–5s cloud GPU restoration:

- **Topaz Photo AI** (`topazlabs/image-upscale` / `fal-ai/topaz/upscale/image`) — Dedicated Face Recovery + Low Resolution V2
- **Crystal Portrait HD** (`philz1337x/crystal-upscaler`) / **ByteDance SeedVR2 Diffusion** (`fal-ai/seedvr/upscale/image`)
- **Recraft Crisp HD** (`recraft-ai/recraft-crisp-upscale` / `fal-ai/recraft/upscale/crisp`)
- **CodeFormer Face Rescue** (`sczhou/codeformer` / `fal-ai/codeformer`)

## Quick Start

```bash
npm install
npm run dev
```
