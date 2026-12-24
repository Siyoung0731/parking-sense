// 반대 차로를 도는 차들
import { loopLine } from "./road.js";

const SPEED = 20 / 3.6;                                    // 시속 20km를 초속으로
const WHEELBASE = 2.75;                                    // 앞바퀴와 뒷바퀴 사이 (m)
const COLORS = ["#e4e6e8", "#3a3f45", "#8c2f2f", "#5d6f5a"];   // 색 하나에 차 한 대

// 바깥 차로의 가운데 선. 내 차와 반대로 돌게 순서를 뒤집고, 끝과 처음을 잇는다
const path = loopLine(50.5, 35.5, 10.5).reverse();
path.push(path[0]);

// marks[i]는 출발점에서 i번째 점까지 달린 거리
const marks = [0];
for (let i = 1; i < path.length; i++) {
  const [ax, az] = path[i - 1], [bx, bz] = path[i];
  marks.push(marks[i - 1] + Math.hypot(bx - ax, bz - az));
}
const total = marks[marks.length - 1];                     // 한 바퀴 길이

// 출발점에서 distance만큼 달린 곳의 위치
function pointAt(distance) {
  const d = distance % total;                              // 한 바퀴를 넘으면 처음부터
  let i = 1;
  while (marks[i] < d) i++;
  const t = (d - marks[i - 1]) / (marks[i] - marks[i - 1]);
  const [ax, az] = path[i - 1], [bx, bz] = path[i];
  return [ax + (bx - ax) * t, az + (bz - az) * t];
}

let cars = [];

// 차들을 같은 간격으로 세운다
export function startTraffic(parent, makeCar) {
  cars = COLORS.map((color, i) => ({
    body: makeCar(parent, color),
    distance: total * i / COLORS.length,
    speed: SPEED,
    corners: null,
  }));
}

// 내 차가 부딪히는 지 검사할 수 있게 차들의 자리를 알려준다.
export function trafficBoxes() {
    return cars.filter((car) => car.corners).map((car) => car.corners);
}

export function updateTraffic(dt, tools, mine) {
    const { groundHeight, carCorners, overlaps } = tools;

    // distance만큼 달린 곳에 차가 있을 때의 위치, 방향, 네 모서리
    const placeAt = (distance) => {
        const [x, z] = pointAt(distance);                       // 뒷바퀴 위치
        const [fx, fz] = pointAt(distance + WHEELBASE);         // 앞바퀴 위치
        const heading = Math.atan2(x - fx, z - fz);
        return { x, z, fx, fz, heading, corners: carCorners(x, z, heading) };
    };

    cars.forEach((car, i) => {
        // 앞차가 가깝거나, 2m나 5m 앞에 내 차가 있으면 멈춘다.
        const front = cars[(i + 1) % cars.length];
        const gap = (front.distance - car.distance + total * 1000) % total;
        const blocked = gap < 10 || [2, 5].some((ahead) => overlaps(placeAt(car.distance + ahead).corners, mine));
        if(blocked) car.speed = Math.max(0, car.speed - 6 * dt);
        else car.speed = Math.min(SPEED, car.speed + 1.5 * dt);

        // 옮겨 보고, 내 차와 겹치면 제자리에 멈춘다.
        let place = placeAt(car.distance + car.speed * dt);
        if(overlaps(place.corners, mine)) {
            car.speed = 0;
            place = placeAt(car.distance);
        } else {
            car.distance += car.speed * dt;
        }
        car.corners = place.corners;

        const { x, z, fx, fz, heading } = place;
        const y = groundHeight(x, z);
        const slope = (groundHeight(fx, fz) - y) / WHEELBASE;
        car.body.position.set(x, y, z);
        car.body.rotation.set(Math.atan(slope), heading, 0, "YXZ");
    });
}