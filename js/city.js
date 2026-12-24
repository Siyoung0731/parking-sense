import * as THREE from "three";

const COLORS = ["#a9604a", "#e6d3bd", "#cfd6d8", "#8c4a3a", "#d9d2c4"];
export const buildings = [];                               // ← 추가: 부딪히면 안 되는 건물 자리

// (x1, z1) 에서 (x2, z2) 까지 상자 건물을 줄지어 세운다.
function row(parent, x1, z1, x2, z2) {
    const tot = Math.hypot(x2 - x1, z2 - z1);
    for(let at = 6; at < tot; at += 13) {
        const t = at / tot;                                 // 0이면 시작점, 1이면 끝점
        const height = 9 + Math.random() * 8;               // 3 ~ 5층 높이
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        const building = new THREE.Mesh(
            new THREE.BoxGeometry(11, height, 11),
            new THREE.MeshStandardMaterial({ color, roughness: 0.9 })
        );
        building.position.set(x1 + (x2 - x1) * t, height / 2, z1 + (z2 - z1) * t);
        building.castShadow = true;
        building.receiveShadow = true;
        parent.add(buildings);
        buildings.push({ x: building.position.x, z: building.position.z, width: 11, depth: 11 });
    }
}

let city;
export function getCity() {
    if(city) return city;
    city = new THREE.Group();
    row(city, -57, -48, 57, -48);                            // 위쪽
    row(city, 63, -41, 63, 41);                              // 오른쪽
    row(city, -63, -41, -63, 41);                            // 왼쪽
    row(city, 9, 48, 57, 48);                                // 아래쪽 (교차로는 비운다)
    row(city, -57, 48, -9, 48);
    return city;
}