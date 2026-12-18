import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

export default {
  targets: [
    {
      engine: web(),
      app: { url: new URL('./index.html', import.meta.url).href },
    },
  ],
} satisfies E2EConfig;
