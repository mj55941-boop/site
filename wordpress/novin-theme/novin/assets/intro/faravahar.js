/* The closing frame of the opening: an Achaemenid faravahar drawn on a pure
   chroma-key green. The green is keyed out at runtime (see ChromaEmblem), so
   the emblem lands transparent on top of the palace. */

export const CHROMA_GREEN = '#00ff00';

function paintFaravahar(ctx) {
  const gold = ctx.createLinearGradient(0, -250, 0, 250);
  gold.addColorStop(0, '#ffe9c8');
  gold.addColorStop(0.42, '#f6cea0');
  gold.addColorStop(1, '#9c6f3d');

  // wings — seven feathers a side, fanning out and up from the disc
  ctx.fillStyle = gold;
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 7; i += 1) {
      const y0 = -128 + i * 33;
      const length = 330 - i * 40;
      const rise = -30 - i * 16;
      const thickness = 13 - i * 1.1;
      ctx.beginPath();
      ctx.moveTo(side * 62, y0 - thickness);
      ctx.quadraticCurveTo(side * (62 + length * 0.5), y0 - thickness + rise * 0.25, side * (62 + length), y0 + rise);
      ctx.quadraticCurveTo(side * (62 + length * 0.5), y0 + thickness + rise * 0.55, side * 62, y0 + thickness);
      ctx.closePath();
      ctx.fill();
    }
  });

  // tail plumes
  [-1, 0, 1].forEach((k) => {
    ctx.beginPath();
    ctx.moveTo(k * 30 - 14, 52);
    ctx.quadraticCurveTo(k * 70 - 20, 150, k * 74, 236);
    ctx.quadraticCurveTo(k * 70 + 20, 150, k * 30 + 14, 52);
    ctx.closePath();
    ctx.fill();
  });

  // ribbons falling from the disc
  ctx.strokeStyle = gold;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(side * 58, 34);
    ctx.quadraticCurveTo(side * 150, 78, side * 196, 176);
    ctx.stroke();
  });

  // the disc
  const disc = ctx.createRadialGradient(-14, -18, 8, 0, 0, 84);
  disc.addColorStop(0, '#fff3dc');
  disc.addColorStop(0.55, '#f6cea0');
  disc.addColorStop(1, '#8f6636');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(0, 0, 82, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(58, 36, 16, 0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.stroke();

  // the mark at the centre: a small ringed sun, as in the house mark
  ctx.strokeStyle = 'rgba(58, 36, 16, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(58, 36, 16, 0.8)';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGreenScreenEmblem(width = 1200, height = 760) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = CHROMA_GREEN;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2 - 20);
  ctx.scale(width / 1200, width / 1200);
  paintFaravahar(ctx);
  ctx.restore();

  return canvas;
}
