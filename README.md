# ImageUP — Remini & Citrus-Grade AI Photo Enhancer

A web application combining **2025–2026 state-of-the-art Cloud GPU restoration models** (Replicate & fal.ai) with a **free instant WebGL2 GPU optical deconvolution + FSR enhancer** directly in the browser.

## 2026 Pro AI Models (Cloud GPU — 2–5s)

| Mode | Replicate Model | fal.ai Model | Best For |
| :--- | :--- | :--- | :--- |
| **Topaz Photo AI** | `topazlabs/image-upscale` (`Low Resolution V2` + Face Recovery) | `fal-ai/topaz/upscale/image` | Commercial #1 all-rounder; beats Remini on natural facial realism |
| **Next-Gen Diffusion / Portrait** | `philz1337x/crystal-upscaler` | `fal-ai/seedvr/upscale/image` (ByteDance SeedVR2 DiT) | Authentic skin pores, hair, fabric micro-texture with zero plastic look |
| **Recraft Crisp HD** | `recraft-ai/recraft-crisp-upscale` | `fal-ai/recraft/upscale/crisp` | Fast Citrus-style clean sharpness (~$0.004 flat/photo) |
| **CodeFormer Face Rescue** | `sczhou/codeformer` | `fal-ai/codeformer` | Severely blurred or vintage family portraits with identity fidelity slider |

## Free Instant WebGL2 GPU Engine (~15–25ms, No API Key Required)

1. **Joint Bilateral Edge-Preserving Denoise & De-Blocking**
2. **2-Iteration Damped Richardson-Lucy Optical Deconvolution** (inverts soft lens blur on GPU)
3. **AMD FidelityFX FSR 1.0 EASU** (12-tap directional edge-adaptive 2× / 4× upscaling)
4. **AMD FidelityFX RCAS + Dual-Scale Local Contrast (Retinex clarity) + Auto Tone**

## Quick Start

```bash
npm install
cp .env.example .env
# Add REPLICATE_API_TOKEN or FAL_KEY in .env (or paste directly inside the Remini AI panel)
npm run dev
```
