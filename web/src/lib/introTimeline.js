/* Timeline of the cinematic opening.

   Act I  — the narrative lines over the Gate of All Nations, the presenting
            mark and the wordmark.
   Act II — the scroll journey: through the gate, into the Apadana hall and up
            to the throne, ending on the chroma-keyed emblem that hands the
            visitor over to the site.

   `sceneJourney` maps the scroll progress (0..1) onto a continuous position
   through the depth scenes, so the backdrop can cross-dissolve from one still
   to the next while the camera keeps pushing forward. */

export const INTRO_SCENES = [
  { src: '/intro/gate-night.webp' },
  { src: '/intro/gate-dusk.webp', depth: '/intro/gate-depth.webp' },
  { src: '/intro/palace-passage.webp' },
  { src: '/intro/palace-hall.webp' },
  { src: '/intro/palace-throne.webp' },
];

export const NARRATIVE = [
  {
    from: 0,
    to: 0.085,
    text: 'دو هزار و پانصد سال پیش، در سرزمینی که امروز جنوب ایران است، شهری با شکوهِ حیرت‌انگیز برپا بود.',
  },
  {
    from: 0.09,
    to: 0.175,
    text: 'این شهر به دست پادشاهان توانمند ساخته شد و پایتخت تشریفاتیِ شاهنشاهی هخامنشی، بزرگ‌ترین امپراتوری روزگار خود، بود.',
  },
  {
    from: 0.18,
    to: 0.255,
    text: 'امروز، ما آن را تخت جمشید می‌شناسیم.',
  },
];

export const PRESENTS = { from: 0.275, to: 0.35 };
export const TITLE = { from: 0.37, to: 0.47 };

/* Act II — entering the palace. */
export const PALACE = [
  {
    from: 0.5,
    to: 0.585,
    text: 'از دروازهٔ ملل می‌گذریم؛ سنگ‌نگاره‌های دو سوی راه، فرستادگان سرزمین‌ها را در برابر ما زنده می‌کنند.',
  },
  {
    from: 0.59,
    to: 0.675,
    text: 'ستون‌های بلندِ آپادانا سر بر آسمان می‌سایند؛ جنگلی از سنگ که سقفِ بارگاه شاهان را بر دوش می‌کشد.',
  },
  {
    from: 0.68,
    to: 0.765,
    text: 'در تالار بار، پلکان‌های کوتاه به تختِ شاه می‌رسند و نورِ سپیده بر سنگ‌نوشته‌ها می‌لغزد.',
  },
];

export const FINAL = { from: 0.8, to: 0.985 };
export const FINAL_LINE = 'اینک، از دل تاریخ، به امروز می‌رسیم.';

/* scroll progress → scene position (0 .. INTRO_SCENES.length - 1) */
const STOPS = [
  [0, 0.5],
  [0.5, 1],
  [0.59, 2],
  [0.68, 3],
  [0.78, 4],
];

const smooth = (t) => t * t * (3 - 2 * t);

export function sceneJourney(progress) {
  const p = Math.min(1, Math.max(0, progress));
  if (p <= STOPS[0][0]) return STOPS[0][1];
  for (let index = 1; index < STOPS.length; index += 1) {
    const [fromP, fromJ] = STOPS[index - 1];
    const [toP, toJ] = STOPS[index];
    if (p <= toP) return fromJ + (toJ - fromJ) * smooth((p - fromP) / (toP - fromP || 1));
  }
  return STOPS[STOPS.length - 1][1];
}

/* the slow forward push of the camera, spread over the whole journey */
export function scenePush(progress) {
  return 0.55 * (sceneJourney(progress) / (INTRO_SCENES.length - 1));
}
