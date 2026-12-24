import Phaser from 'phaser';

export const FISH_SPECIES = [
  'fish-clown',
  'fish-tang',
  'fish-angel',
  'fish-puffer',
  'fish-butterfly',
  'fish-coral',
] as const;

export type FishSpeciesKey = (typeof FISH_SPECIES)[number];

function createCanvasTex(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const canvasTex = scene.textures.createCanvas(key, width, height);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  draw(ctx, width, height);
  ctx.restore();
  canvasTex.refresh();
}

function drawCuteEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#0f172a';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + r * 0.22, y, r * 0.56, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x + r * 0.36, y - r * 0.25, r * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

function drawSmile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color = '#7c2d12'
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawBodyHighlight(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): void {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, -0.1, 0, Math.PI * 2);
  const grad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
  grad.addColorStop(0, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

export function generateAllAssets(scene: Phaser.Scene): void {
  const FW = 220;
  const FH = 148;

  // 1. Clownfish (orange with white curved bands)
  createCanvasTex(scene, 'fish-clown', FW, FH, (ctx) => {
    // Tail fin
    ctx.beginPath();
    ctx.moveTo(56, 74);
    ctx.quadraticCurveTo(18, 36, 14, 46);
    ctx.quadraticCurveTo(26, 74, 14, 102);
    ctx.quadraticCurveTo(18, 112, 56, 74);
    ctx.closePath();
    ctx.fillStyle = '#fb923c';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#9a3412';
    ctx.stroke();

    // Top dorsal fin
    ctx.beginPath();
    ctx.moveTo(76, 36);
    ctx.quadraticCurveTo(116, 4, 152, 34);
    ctx.closePath();
    ctx.fillStyle = '#f97316';
    ctx.fill();
    ctx.stroke();

    // Bottom pelvic fin
    ctx.beginPath();
    ctx.moveTo(86, 114);
    ctx.quadraticCurveTo(106, 140, 128, 114);
    ctx.closePath();
    ctx.fillStyle = '#f97316';
    ctx.fill();
    ctx.stroke();

    // Main body
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(122, 74, 72, 46, 0, 0, Math.PI * 2);
    const bodyGrad = ctx.createLinearGradient(122, 26, 122, 122);
    bodyGrad.addColorStop(0, '#fdba74');
    bodyGrad.addColorStop(0.45, '#f97316');
    bodyGrad.addColorStop(1, '#c2410c');
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.clip();

    // White clownfish stripes
    ctx.strokeStyle = '#fff7ed';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(84, 24);
    ctx.quadraticCurveTo(96, 74, 84, 124);
    ctx.stroke();

    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(154, 26);
    ctx.quadraticCurveTo(164, 74, 154, 122);
    ctx.stroke();
    ctx.restore();

    // Body outline
    ctx.beginPath();
    ctx.ellipse(122, 74, 72, 46, 0, 0, Math.PI * 2);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#9a3412';
    ctx.stroke();

    drawBodyHighlight(ctx, 118, 46, 44, 14);
    drawCuteEye(ctx, 168, 62, 11);
    drawSmile(ctx, 174, 79, 8, '#7c2d12');
  });

  // 2. Royal Blue Tang (blue with sunny yellow tail & fins)
  createCanvasTex(scene, 'fish-tang', FW, FH, (ctx) => {
    // Yellow tail
    ctx.beginPath();
    ctx.moveTo(56, 74);
    ctx.lineTo(14, 38);
    ctx.quadraticCurveTo(28, 74, 14, 110);
    ctx.closePath();
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1e3a8a';
    ctx.stroke();

    // Top fin
    ctx.beginPath();
    ctx.moveTo(68, 40);
    ctx.quadraticCurveTo(120, 6, 166, 38);
    ctx.closePath();
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.stroke();

    // Bottom fin
    ctx.beginPath();
    ctx.moveTo(76, 110);
    ctx.quadraticCurveTo(120, 140, 160, 108);
    ctx.closePath();
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(124, 74, 72, 44, 0, 0, Math.PI * 2);
    const grad = ctx.createLinearGradient(124, 28, 124, 120);
    grad.addColorStop(0, '#60a5fa');
    grad.addColorStop(0.5, '#2563eb');
    grad.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    // Dark navy accent swoosh
    ctx.beginPath();
    ctx.moveTo(54, 62);
    ctx.quadraticCurveTo(114, 24, 170, 56);
    ctx.quadraticCurveTo(116, 44, 54, 82);
    ctx.closePath();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(124, 74, 72, 44, 0, 0, Math.PI * 2);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#1e3a8a';
    ctx.stroke();

    drawBodyHighlight(ctx, 122, 46, 44, 13);
    drawCuteEye(ctx, 170, 63, 11);
    drawSmile(ctx, 176, 80, 8, '#0f172a');
  });

  // 3. Tropical Angelfish (purple/magenta with golden stripes)
  createCanvasTex(scene, 'fish-angel', FW, FH, (ctx) => {
    // Flowing tail
    ctx.beginPath();
    ctx.moveTo(58, 74);
    ctx.quadraticCurveTo(22, 34, 12, 32);
    ctx.quadraticCurveTo(32, 74, 12, 116);
    ctx.quadraticCurveTo(22, 114, 58, 74);
    ctx.closePath();
    ctx.fillStyle = '#c084fc';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#581c87';
    ctx.stroke();

    // Tall dorsal & ventral ribbon fins
    ctx.beginPath();
    ctx.moveTo(74, 42);
    ctx.quadraticCurveTo(106, 2, 146, 30);
    ctx.closePath();
    ctx.fillStyle = '#f472b6';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(74, 106);
    ctx.quadraticCurveTo(106, 146, 146, 118);
    ctx.closePath();
    ctx.fillStyle = '#f472b6';
    ctx.fill();
    ctx.stroke();

    // Diamond-rounded body
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(124, 74, 70, 48, 0, 0, Math.PI * 2);
    const grad = ctx.createLinearGradient(124, 24, 124, 124);
    grad.addColorStop(0, '#e879f9');
    grad.addColorStop(0.5, '#a855f7');
    grad.addColorStop(1, '#7e22ce');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    // Golden vertical stripes
    ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.fillRect(78, 20, 12, 110);
    ctx.fillRect(150, 20, 10, 110);
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(124, 74, 70, 48, 0, 0, Math.PI * 2);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#581c87';
    ctx.stroke();

    drawBodyHighlight(ctx, 120, 46, 42, 13);
    drawCuteEye(ctx, 170, 62, 11);
    drawSmile(ctx, 174, 80, 7.5, '#4c1d95');
  });

  // 4. Cute Mint Pufferfish (emerald/mint with playful spots & blush)
  createCanvasTex(scene, 'fish-puffer', FW, FH, (ctx) => {
    // Small rounded tail
    ctx.beginPath();
    ctx.moveTo(58, 74);
    ctx.quadraticCurveTo(22, 46, 20, 74);
    ctx.quadraticCurveTo(22, 102, 58, 74);
    ctx.closePath();
    ctx.fillStyle = '#34d399';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#065f46';
    ctx.stroke();

    // Little spiky crown
    ctx.beginPath();
    ctx.moveTo(86, 30);
    ctx.lineTo(100, 14);
    ctx.lineTo(116, 26);
    ctx.lineTo(132, 14);
    ctx.lineTo(146, 30);
    ctx.closePath();
    ctx.fillStyle = '#6ee7b7';
    ctx.fill();
    ctx.stroke();

    // Round body
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(124, 74, 68, 50, 0, 0, Math.PI * 2);
    const grad = ctx.createLinearGradient(124, 24, 124, 124);
    grad.addColorStop(0, '#6ee7b7');
    grad.addColorStop(0.55, '#10b981');
    grad.addColorStop(1, '#047857');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    // Creamy belly
    ctx.beginPath();
    ctx.ellipse(126, 108, 60, 26, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ecfdf5';
    ctx.fill();

    // Cute spots
    ctx.fillStyle = 'rgba(6, 95, 70, 0.25)';
    ctx.beginPath();
    ctx.arc(82, 54, 8, 0, Math.PI * 2);
    ctx.arc(154, 46, 7, 0, Math.PI * 2);
    ctx.arc(76, 76, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(124, 74, 68, 50, 0, 0, Math.PI * 2);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#065f46';
    ctx.stroke();

    // Rosy cheek
    ctx.beginPath();
    ctx.ellipse(162, 78, 8, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
    ctx.fill();

    drawBodyHighlight(ctx, 118, 44, 42, 13);
    drawCuteEye(ctx, 168, 62, 11.5);
    drawSmile(ctx, 174, 80, 7.5, '#064e3b');
  });

  // 5. Sunny Butterflyfish (golden yellow with coral fins)
  createCanvasTex(scene, 'fish-butterfly', FW, FH, (ctx) => {
    // Scalloped coral tail
    ctx.beginPath();
    ctx.moveTo(56, 74);
    ctx.quadraticCurveTo(18, 34, 16, 54);
    ctx.quadraticCurveTo(28, 74, 16, 94);
    ctx.quadraticCurveTo(18, 114, 56, 74);
    ctx.closePath();
    ctx.fillStyle = '#fb7185';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#92400e';
    ctx.stroke();

    // Top fin
    ctx.beginPath();
    ctx.moveTo(74, 34);
    ctx.quadraticCurveTo(122, 6, 160, 36);
    ctx.closePath();
    ctx.fillStyle = '#fb7185';
    ctx.fill();
    ctx.stroke();

    // Bottom fin
    ctx.beginPath();
    ctx.moveTo(82, 112);
    ctx.quadraticCurveTo(120, 140, 152, 112);
    ctx.closePath();
    ctx.fillStyle = '#fb7185';
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(124, 74, 72, 46, 0, 0, Math.PI * 2);
    const grad = ctx.createLinearGradient(124, 26, 124, 122);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.5, '#facc15');
    grad.addColorStop(1, '#eab308');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    // Decorative coral diagonal stripes
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(64, 24);
    ctx.lineTo(90, 126);
    ctx.moveTo(154, 24);
    ctx.lineTo(176, 126);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(124, 74, 72, 46, 0, 0, Math.PI * 2);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#92400e';
    ctx.stroke();

    drawBodyHighlight(ctx, 120, 46, 44, 13);
    drawCuteEye(ctx, 170, 62, 11);
    drawSmile(ctx, 176, 79, 8, '#92400e');
  });

  // 6. Coral Reef Fish (vibrant berry pink with turquoise fins)
  createCanvasTex(scene, 'fish-coral', FW, FH, (ctx) => {
    // Turquoise fan tail
    ctx.beginPath();
    ctx.moveTo(56, 74);
    ctx.lineTo(14, 36);
    ctx.quadraticCurveTo(26, 74, 14, 112);
    ctx.closePath();
    ctx.fillStyle = '#2dd4bf';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#831843';
    ctx.stroke();

    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(72, 36);
    ctx.quadraticCurveTo(118, 6, 160, 36);
    ctx.closePath();
    ctx.fillStyle = '#2dd4bf';
    ctx.fill();
    ctx.stroke();

    // Ventral fin
    ctx.beginPath();
    ctx.moveTo(84, 112);
    ctx.quadraticCurveTo(118, 138, 148, 112);
    ctx.closePath();
    ctx.fillStyle = '#2dd4bf';
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(124, 74, 72, 45, 0, 0, Math.PI * 2);
    const grad = ctx.createLinearGradient(124, 28, 124, 120);
    grad.addColorStop(0, '#f9a8d4');
    grad.addColorStop(0.5, '#ec4899');
    grad.addColorStop(1, '#be185d');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    // Turquoise wave band
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.65)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(76, 26);
    ctx.quadraticCurveTo(92, 74, 76, 122);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(124, 74, 72, 45, 0, 0, Math.PI * 2);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#831843';
    ctx.stroke();

    drawBodyHighlight(ctx, 122, 46, 44, 13);
    drawCuteEye(ctx, 170, 62, 11);
    drawSmile(ctx, 176, 79, 8, '#831843');
  });

  // Bubble texture
  createCanvasTex(scene, 'bubble', 48, 48, (ctx) => {
    const grad = ctx.createRadialGradient(18, 16, 4, 24, 24, 20);
    grad.addColorStop(0, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.5, 'rgba(186,230,253,0.3)');
    grad.addColorStop(1, 'rgba(255,255,255,0.65)');
    ctx.beginPath();
    ctx.arc(24, 24, 20, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(17, 16, 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();
  });

  // Star particle
  createCanvasTex(scene, 'star-particle', 44, 44, (ctx) => {
    ctx.translate(22, 22);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const a2 = a1 + (2 * Math.PI) / 10;
      const x1 = Math.cos(a1) * 18;
      const y1 = Math.sin(a1) * 18;
      const x2 = Math.cos(a2) * 8;
      const y2 = Math.sin(a2) * 8;
      if (i === 0) ctx.moveTo(x1, y1);
      else ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.closePath();
    ctx.fillStyle = '#fde047';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();
  });

  // Sparkle particle
  createCanvasTex(scene, 'sparkle-particle', 32, 32, (ctx) => {
    ctx.translate(16, 16);
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(2, -2, 14, 0);
    ctx.quadraticCurveTo(2, 2, 0, 14);
    ctx.quadraticCurveTo(-2, 2, -14, 0);
    ctx.quadraticCurveTo(-2, -2, 0, -14);
    ctx.closePath();
    ctx.fillStyle = '#e0f2fe';
    ctx.fill();
  });

  // Corals
  const coralDefs = [
    { key: 'coral-pink', main: '#fb7185', tip: '#fda4af', stroke: '#be123c' },
    { key: 'coral-orange', main: '#fb923c', tip: '#fed7aa', stroke: '#c2410c' },
    { key: 'coral-purple', main: '#c084fc', tip: '#e9d5ff', stroke: '#7e22ce' },
  ];
  for (const c of coralDefs) {
    createCanvasTex(scene, c.key, 120, 120, (ctx) => {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = c.stroke;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(60, 114);
      ctx.quadraticCurveTo(56, 74, 34, 46);
      ctx.moveTo(60, 114);
      ctx.quadraticCurveTo(60, 64, 62, 24);
      ctx.moveTo(60, 114);
      ctx.quadraticCurveTo(68, 76, 92, 48);
      ctx.moveTo(46, 66);
      ctx.lineTo(22, 68);
      ctx.moveTo(76, 70);
      ctx.lineTo(100, 74);
      ctx.stroke();

      ctx.strokeStyle = c.main;
      ctx.lineWidth = 15;
      ctx.stroke();

      // Glowing tips
      ctx.fillStyle = c.tip;
      const tips = [
        [34, 46],
        [62, 24],
        [92, 48],
        [22, 68],
        [100, 74],
      ];
      for (const [tx, ty] of tips) {
        ctx.beginPath();
        ctx.arc(tx, ty, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // Seaweed
  createCanvasTex(scene, 'seaweed', 70, 160, (ctx) => {
    const drawBlade = (ox: number, h: number, color: string) => {
      ctx.beginPath();
      ctx.moveTo(ox, 158);
      ctx.bezierCurveTo(ox - 18, 158 - h * 0.35, ox + 18, 158 - h * 0.65, ox - 4, 158 - h);
      ctx.bezierCurveTo(ox + 22, 158 - h * 0.6, ox - 6, 158 - h * 0.3, ox + 10, 158);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };
    drawBlade(18, 115, '#0d9488');
    drawBlade(42, 100, '#14b8a6');
    drawBlade(28, 146, '#22c55e');
  });

  // Starfish
  createCanvasTex(scene, 'starfish', 64, 64, (ctx) => {
    ctx.translate(32, 32);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const a2 = a1 + (2 * Math.PI) / 10;
      const x1 = Math.cos(a1) * 26;
      const y1 = Math.sin(a1) * 26;
      const x2 = Math.cos(a2) * 11;
      const y2 = Math.sin(a2) * 11;
      if (i === 0) ctx.moveTo(x1, y1);
      else ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.closePath();
    ctx.fillStyle = '#fb7185';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#be123c';
    ctx.stroke();

    ctx.fillStyle = '#ffe4e6';
    ctx.beginPath();
    ctx.arc(0, -12, 2.5, 0, Math.PI * 2);
    ctx.arc(11, -3, 2.5, 0, Math.PI * 2);
    ctx.arc(7, 10, 2.5, 0, Math.PI * 2);
    ctx.arc(-7, 10, 2.5, 0, Math.PI * 2);
    ctx.arc(-11, -3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Seashell
  createCanvasTex(scene, 'seashell', 58, 48, (ctx) => {
    ctx.beginPath();
    ctx.moveTo(29, 44);
    ctx.quadraticCurveTo(4, 30, 8, 14);
    ctx.quadraticCurveTo(29, 2, 50, 14);
    ctx.quadraticCurveTo(54, 30, 29, 44);
    ctx.closePath();
    ctx.fillStyle = '#fde68a';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d97706';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(217, 119, 6, 0.5)';
    ctx.lineWidth = 2;
    for (const dx of [-12, -5, 5, 12]) {
      ctx.beginPath();
      ctx.moveTo(29, 42);
      ctx.lineTo(29 + dx, 12);
      ctx.stroke();
    }
  });

  // Background silhouette: Sea Turtle
  createCanvasTex(scene, 'bg-turtle', 120, 72, (ctx) => {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.18)';
    // Shell
    ctx.beginPath();
    ctx.ellipse(56, 36, 32, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.ellipse(98, 34, 14, 9, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // Flippers
    ctx.beginPath();
    ctx.ellipse(68, 16, 16, 7, -0.5, 0, Math.PI * 2);
    ctx.ellipse(68, 56, 16, 7, 0.5, 0, Math.PI * 2);
    ctx.ellipse(26, 26, 10, 5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(26, 46, 10, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Background silhouette: Jellyfish
  createCanvasTex(scene, 'bg-jellyfish', 72, 100, (ctx) => {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
    ctx.beginPath();
    ctx.arc(36, 32, 24, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.15)';
    ctx.lineWidth = 3;
    for (const x of [20, 30, 42, 52]) {
      ctx.beginPath();
      ctx.moveTo(x, 34);
      ctx.quadraticCurveTo(x - 6, 58, x + 4, 86);
      ctx.stroke();
    }
  });
}
