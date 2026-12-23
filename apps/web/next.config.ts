import type { NextConfig } from 'next';

// 앱에 넣을 정적 화면은 같은 코드를 BUILD_TARGET=app 으로 빌드한다.
const forApp = process.env.BUILD_TARGET === 'app';

const config: NextConfig = {
  output: forApp ? 'export' : undefined,
  distDir: forApp ? 'dist-app' : '.next',
  // /m → /m/index.html. 단순한 파일 서버에서도 열린다.
  trailingSlash: true,
  transpilePackages: ['@mandalart/bridge', '@mandalart/core', '@mandalart/tokens'],
};

export default config;
