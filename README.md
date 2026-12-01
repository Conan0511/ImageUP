# ImageUP — Remini-Style AI Face & Photo Enhancer

A sleek web application for **Remini-style AI face & photo restoration** powered by **Cloud GPUs (Replicate & fal.ai)** alongside an **instant 15ms WebGL2 GPU enhancer** built directly into the browser.

## Features

- **Remini AI Face & Photo Restoration (Cloud GPU — 2–5s):**
  - **CodeFormer (Flagship):** Restores blurry eyes, skin texture, hair, and full backgrounds (via Real-ESRGAN) with an adjustable **Face Fidelity** slider (`10%–100%`) so portraits stay natural and authentic.
  - **GFPGAN v1.4 / Face Enhancement:** Fast, natural portrait and selfie rescue.
  - **Real-ESRGAN / AuraSR v2:** Full-scene 2× and 4× HD super-resolution with face cleanup.
  - Supports both **Replicate** and **fal.ai** through a secure server-side API proxy (`/api/enhance`) with zero CORS issues.
- **Instant 1-Tap WebGL2 GPU Engine (~15ms, Free & Offline):**
  - Edge-preserving **Joint Bilateral Denoise & De-Blocking**
  - **AMD FidelityFX FSR 1.0 EASU** 12-tap edge-adaptive upscaling (`1×`, `2× HD`, `4× Ultra`)
  - **AMD FidelityFX RCAS** halo-free contrast-adaptive unblur + auto histogram tone/white balance
- **Studio Workflow:**
  - Interactive **Before / After** split comparison slider, **Hold Original** (`\` key), and zoom controls
  - Live **RGB & Luminance Histogram**
  - Multi-photo **Batch Filmstrip** with **Save All** export
  - Full manual **Light, Color, Detail & Atmosphere** sliders + Undo/Redo (`Ctrl+Z` / `Ctrl+Shift+Z`)

## Quick Start

```bash
npm install
cp .env.example .env
# Optional: add REPLICATE_API_TOKEN or FAL_KEY in .env (or paste your key inside the app UI)
npm run dev
```

## Cloud GPU API Setup

1. Get an API key from [Replicate](https://replicate.com/account/api-tokens) (`REPLICATE_API_TOKEN`) or [fal.ai](https://fal.ai/dashboard/keys) (`FAL_KEY`).
2. Add it to `.env` (never committed to git) **or** click **Add Key** inside the **Remini AI** panel in the app.
3. Without an API key, the **1-Tap GPU** (~15ms WebGL2) and **Adjust** tabs still work completely free and offline.
