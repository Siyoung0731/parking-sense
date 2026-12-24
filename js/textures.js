// 질감과 하늘 : 이미지 파일 없이 캔버스에 직접 그린다
import * as THREE from "three";

export function makeCanvas(width, height, draw) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext("2d"), width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;         // 비스듬히 봐도 덜 흐리게
    return texture;
}

// 점마다 밝기를 조금씩 다르게 해서 거친 표면처럼 보이게 한다.
export function addGrain(ctx, w, h, strength) {
    const img = ctx.getImageData(0, 0, w, h);
    for(let i = 0; i < img.data.length; i += 4) {
        const shift = (Math.random() - 0.5) * strength;
        for(let c = 0; c < 3; c++) img.data[i + c] += shift;
    }
    ctx.putImageData(img, 0, 0);
}

// 흐릿한 얼룩. 가장자리를 넘으면 반대쪽에서도 그려서 이음새를 없앤다.
export function addBlot(ctx, w, h, x, y, radius, color) {
    for(const dx of [-w, 0, w]) {
        for(const dy of [-h, 0, h]) {
            const glow = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, radius)
            glow.addColorStop(0, color);
            glow.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = glow;
            ctx.fillRect(x + dx - radius, y + dy - radius, radius * 2, radius * 2);
        }
    }
} 
export const asphalt = makeCanvas(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#5f6265";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
        const color = i % 3 ? "rgba(30, 32, 34, 0.05)" : "rgba(190, 190, 185, 0.05)";
        addBlot(ctx, w, h, Math.random() * w, Math.random() * h, 80 + Math.random() * 180, color);
    }
    addGrain(ctx, w, h, 60);
});

export const concrete = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#a9a59d";
    ctx.fillRect(0, 0, w, h);
    for(let i = 0; i < 25; i++) {
        addBlot(ctx, w, h, Math.random() * w, Math.random() * h, 30 + Math.random() * 90, "rgba(60, 56, 50, 0.12)");
    }
    addGrain(ctx, w, h, 30);
});

// 군데군데 벗겨진 흰 페인트
export const paintTexture = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#dcdcd6";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "destination-out";           // 칠한 곳을 지우기
    for(let i = 0; i < 2600; i++) {
        ctx.globalAlpha = Math.random();
        ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 5, 1 + Math.random() * 7);
    }
});

export const sky = makeCanvas(2048, 1024, (ctx, w, h) => {
  const image = ctx.createImageData(w, h);
  const grid = Array.from({ length: 65536 }, Math.random);
  const smoothStep = (t) => t * t * (3 - 2 * t);
  // 구름 무늬: 크기가 다른 무작위 얼룩을 여러 겹 더한다
  const noise = (x, y, wrap) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), tx = smoothStep(x - x0), ty = smoothStep(y - y0);
    const at = (i, j) => grid[((j * 157) % 65536 + (i % wrap)) % 65536];
    return (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty;
  };
  for (let y = 0; y < h; y++) {
    const up = Math.max(0, 1 - y / (h / 2));                    // 1은 머리 위, 0은 지평선
    for (let x = 0; x < w; x++) {
      let cloud = 0;
      if (up > 0.03) for (let k = 0, size = 10, power = 0.5; k < 5; k++, size *= 2, power /= 2) {
        cloud += noise(x / w * size, y / h * size * 1.7 + k * 7, size) * power;
      }
      const white = Math.max(0, Math.min(1, (cloud - 0.5) * 5)) * Math.min(1, up * 4) * 0.85;
      const blue = Math.min(1, up * 1.5), i = (y * w + x) * 4;
      [[207, 86, 250], [217, 140, 250], [223, 196, 252]].forEach(([low, high, tone], c) => {   // 지평선은 안개와 같은 색
        const base = low + (high - low) * blue;
        image.data[i + c] = base + (tone - base) * white;
      });
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
});