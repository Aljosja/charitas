// Maakt de PNG-iconen voor installeren op telefoon uit public/icon.svg: npx pwa-assets-generator
import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

export default defineConfig({
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#f7d8e2' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#f7d8e2' } }
  },
  images: ['public/icon.svg']
});
