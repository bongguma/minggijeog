import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** 화면을 거치지 않고 저장소에 만다라트를 넣는다. 별표로 시작하는 항목은 완료한 것이다. */
export async function openSample(page: Page, query = '') {
  const id = '00000000-0000-4000-8000-000000000001';
  const goals = ['달리기 거리', '속도와 페이스', '근력', '식단', '부상 예방', '수면과 회복', '장비', '대회 준비'];
  const rows = [
    ['*쉬지 않고 3km', '*쉬지 않고 5km', '*쉬지 않고 8km', '10km 완주', '12km 완주', '15km 완주', '18km 완주', '*한 달 60km 채우기'],
    ['*내 평균 페이스 재기', '*1km 6분 30초', '5km 32분', '10km 65분', '인터벌 400m 8번', '언덕 달리기 5회', '심박 구간 정하기', '후반 가속 연습'],
    ['*스쿼트 자세 배우기', '플랭크 2분', '런지 좌우 20개', '카프레이즈 50개', '*하체 루틴 만들기', '코어 루틴 만들기', '팔굽혀펴기 20개', '한 발 균형 1분'],
    ['*아침 식단 정하기', '*물병 들고 다니기', '달리기 전 간식 찾기', '에너지젤 시식하기', '야식 끊기 2주', '단백질 식단 짜기', '대회 전날 메뉴 정하기', '*카페인 줄이기'],
    ['*발 모양 검사받기', '*준비운동 영상 고르기', '*마무리 스트레칭 외우기', '폼롤러 사용법 익히기', '무릎 테이핑 배우기', '발목 강화 루틴', '*통증 기록표 만들기', '정형외과 한 곳 찾기'],
    ['*취침 시간 정하기', '수면 앱 연결하기', '7시간 수면 2주', '*쉬는 요일 정하기', '회복 달리기 배우기', '반신욕 해 보기', '낮잠 20분 규칙', '마사지건 써 보기'],
    ['*러닝화 고르기', '*러닝 양말 3켤레', '*스마트워치 설정', '여벌 러닝화 길들이기', '러닝 벨트 사기', '바람막이 준비', '선크림 고르기', ''],
    ['*대회 고르기', '*참가 신청하기', '코스 답사하기', '10km 대회 나가기', '숙소와 교통 예약', '급수 전략 세우기', '페이스 표 만들기', '응원해 줄 사람 모으기'],
  ];
  const mandalart = {
    schemaVersion: 1,
    id,
    core: '하프 마라톤 완주하기',
    goals,
    actions: rows.map((row) => row.map((text) => ({ text: text.replace('*', ''), done: text.startsWith('*') }))),
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
  await page.goto('/m/?id=none');
  await page.evaluate(
    ([key, json, index]) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('mandalart', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('documents');
        request.onsuccess = () => {
          const tx = request.result.transaction('documents', 'readwrite');
          tx.objectStore('documents').put(json, key);
          tx.objectStore('documents').put(index, 'mandalart/index');
          tx.oncomplete = () => {
            request.result.close();
            resolve();
          };
        };
        request.onerror = () => reject(request.error);
      }),
    [`mandalart/${id}`, JSON.stringify(mandalart), JSON.stringify([id])] as const,
  );
  await page.goto(`/m/?id=${id}${query}`);
}

/** 글이 저장소에 닿을 때까지 기다린다. 화면은 저장보다 먼저 바뀌므로, 새로고침하기 전에 쓴다. */
export async function expectSaved(page: Page, text: string) {
  const readAll = () =>
    page.evaluate(
      () =>
        new Promise<string>((resolve, reject) => {
          const request = indexedDB.open('mandalart', 1);
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const all = request.result.transaction('documents').objectStore('documents').getAll();
            all.onsuccess = () => {
              request.result.close();
              resolve(all.result.join());
            };
          };
        }),
    );
  await expect.poll(readAll).toContain(text);
}
