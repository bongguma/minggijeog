import { defineConfig } from '@playwright/test';

const phone = { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true };

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:3100', locale: 'ko-KR' },
  projects: [
    { name: 'phone', testIgnore: 'app.spec.ts', use: phone },
    { name: 'desktop', testIgnore: 'app.spec.ts', use: { viewport: { width: 1280, height: 860 } } },
    // 앱에 넣을 정적 화면을 앱의 브리지 코드와 함께 연다. 웹뷰 대신 Chromium을 쓴다.
    { name: 'app', testMatch: 'app.spec.ts', use: { ...phone, baseURL: 'http://127.0.0.1:3200' } },
  ],
  webServer: [
    { command: 'pnpm start --port 3100', url: 'http://localhost:3100', reuseExistingServer: !process.env.CI },
    { command: 'node e2e/serve-app.mjs 3200', url: 'http://127.0.0.1:3200', reuseExistingServer: !process.env.CI },
  ],
});
