# 만다라트

중심 목표 1개를 세부 목표 8개와 실천 항목 64개로 펼치는 9×9 계획표입니다. 화면은 Next.js로 한 번만 만들고, React Native 앱은 그 화면을 웹뷰로 보여 줍니다.

## 구조

pnpm 모노레포입니다. 의존 방향은 `apps → packages` 한쪽뿐입니다.

| 위치 | 하는 일 |
| --- | --- |
| `apps/web` | Next.js 화면과 브라우저 저장소 |
| `apps/mobile` | Expo 앱. 웹뷰와 기기 저장소 |
| `packages/core` | 데이터 모델, 변경 적용, 진행률. React에 의존하지 않음 |
| `packages/bridge` | 웹과 앱이 주고받는 메시지 규격 |
| `packages/tokens` | 디자인시스템의 색, 글꼴, 간격 값 |

폴더는 아래 순서의 PR에서 하나씩 추가됩니다.

## 시작하기

Node 22 이상과 pnpm이 필요합니다.

```bash
corepack enable
pnpm install
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

## 브랜치

| 브랜치 | 역할 | 들어오는 PR | 머지 방식 |
| --- | --- | --- | --- |
| `main` | 운영 배포 | `dev` | 머지 커밋 |
| `dev` | 개발 배포 | `feat/*`, `fix/*`, `chore/*` | 스쿼시 |

- `main`과 `dev`에는 직접 푸시하지 않습니다.
- PR 하나는 한 가지 구조만 바꾸고, 그 자체로 CI를 통과합니다.
- 앞 PR에 기대는 작업은 앞 PR의 브랜치를 base로 쌓고, 아래 PR부터 머지합니다.
- 급한 운영 수정은 `main`에서 `fix/*`를 만들어 `main`에 머지한 뒤, 같은 내용을 `dev`에도 머지합니다.
