// 길의 모양: 모퉁이, 경사로, 한 바퀴 도는 선 (그리기와 채점이 함께 쓴다)

// 둥근 모퉁이를 짧은 직선 여러 개로 나눈 점들 (중심 x, z, 시작 각도, 끝 각도, 반경)
export function corner(x, z, from, to, radius = 1) {
  return Array.from({ length: 9 }, (_, i) => {
    const angle = (from + (to - from) * i / 8) * Math.PI / 180;
    return [x + Math.cos(angle) * radius, z + Math.sin(angle) * radius];
  });
}

// 경사로 : 오르막 12% 12.5m, 둥근 정상 4m, 내리막 8.5%
export const HILL = { from: -16, up: 0.12, upLength: 12.5, topLength: 4, down: 0.085 };
HILL.to = HILL.from + 16.5 + (1.5 + 0.07) / HILL.down;        // 내리막이 끝나는 곳
HILL.zone = [HILL.from + 1, HILL.from + HILL.upLength - 1];   // 정지 구간 (앞 범퍼 기준)

export function hillHeight(x) {
  const d = x - HILL.from;
  if (d <= 0 || x >= HILL.to) return 0;
  if (d <= HILL.upLength) return d * HILL.up;
  const t = Math.min(d - HILL.upLength, HILL.topLength);
  const top = HILL.upLength * HILL.up + t * HILL.up - (HILL.up + HILL.down) / (2 * HILL.topLength) * t * t;
  return top - Math.max(0, d - HILL.upLength - HILL.topLength) * HILL.down;
}

// 경사로를 잘게 나눈 x 위치들
export const HILL_XS = [0, 4, 8, 12.5, 13.3, 14.1, 14.9, 15.7, 16.5, 22, 28].map((d) => HILL.from + d).concat(HILL.to);

// 한 바퀴 도는 길의 선. 교차로가 있는 아래쪽 가운데 15m는 비워 둔다
export function loopLine(halfX, halfZ, radius) {
  const x = halfX - radius, z = halfZ - radius;
  return [
    [-7.5, halfZ], ...corner(-x, z, 90, 180, radius), ...corner(-x, -z, 180, 270, radius),
    ...HILL_XS.map((hillX) => [hillX, -halfZ]),                        // 경사로에서는 선도 꺾여 올라간다
    ...corner(x, -z, 270, 360, radius), ...corner(x, z, 0, 90, radius), [7.5, halfZ],
  ];
}