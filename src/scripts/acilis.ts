// Açılış: logonun çizgileri karanlıkta kendi doğrultularında kayıp birleşir. Logo pencereye döner, içinden salon görünür;
// pencere büyüyüp ekranı kaplarken ad ve menü yerine çıkar. İlk dokunuşta biter.
import { core, outline } from '../data/logo';

const out = 'cubic-bezier(0.16, 1, 0.3, 1)';
const inOut = 'cubic-bezier(0.76, 0, 0.24, 1)';

interface Parts {
  /** Sahneyi tutan, logo biçiminde kesilen kutu */
  door: HTMLElement;
  /** Salon görünene kadar logonun içini dolduran renk */
  glow: HTMLElement;
  /** Parçaları birleşen logo */
  mark: SVGSVGElement;
  /** Adın iki kelimesi; her birinin içinde aşağıdan çıkan bir parça var */
  words: HTMLElement[];
  /** Sonradan çıkan satırlar: menü, unvan, ürün listesi */
  lines: HTMLElement[];
}

export async function playIntro({ door, glow, mark, words, lines }: Parts, ready: Promise<unknown>, light: () => void) {
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  const w = innerWidth;
  const h = door.offsetHeight;
  const box = mark.getBoundingClientRect();
  const unit = box.width / 92;

  const running: Animation[] = [];
  const run = (element: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    const animation = element.animate(frames, { fill: 'both', ...options });
    running.push(animation);
    return animation;
  };

  let skipped = false;
  let skip = () => {};
  const stop = new Promise<void>((resolve) => {
    skip = () => {
      skipped = true;
      resolve();
    };
  });
  const signals = ['pointerdown', 'wheel', 'keydown', 'touchstart', 'resize'] as const;
  for (const name of signals) addEventListener(name, skip, { passive: true });

  // Salon, ad ve menü sıraları gelene kadar kapalı
  run(door, [{ clipPath: 'inset(50%)' }, { clipPath: 'inset(50%)' }], { duration: 1 });
  run(glow, [{ opacity: 1 }, { opacity: 1 }], { duration: 1 });
  const shown = [
    ...words.map((word, i) =>
      run(
        word.firstElementChild!,
        [
          { transform: 'translateY(112%)', clipPath: 'inset(-10% -5% 112% -5%)' },
          { transform: 'none', clipPath: 'inset(-10% -5% -25% -5%)' },
        ],
        { duration: 1000, delay: 1350 + i * 90, easing: out },
      ),
    ),
    ...lines.map((element, i) =>
      run(
        element,
        [
          { transform: 'translateY(105%)', clipPath: 'inset(0 -2% 105% -2%)' },
          { transform: 'none', clipPath: 'inset(0 -2% -20% -2%)' },
        ],
        { duration: 900, delay: 1500 + i * 45, easing: out },
      ),
    ),
  ];
  for (const animation of shown) animation.pause();

  // Her çizgi ekranın dışından kendi eğimiyle gelir (eğim 1/3), en son A'nın kuşağı araya girer
  const far = h / 2 / unit + 60;
  const [left, right, arm, bar] = mark.children;
  const slide = (piece: Element, x: number, y: number, delay: number) =>
    run(piece, [{ transform: `translate(${(x * far) / 3}px, ${y * far}px)` }, { transform: 'none' }], { duration: 950, delay, easing: out });
  run(mark, [{ opacity: 1 }, { opacity: 1 }], { duration: 1 });
  slide(left, -1, 1, 60);
  slide(right, -1, -1, 170);
  slide(arm, 1, -1, 280);
  const built = run(bar, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 480, delay: 780, easing: inOut });
  delete document.documentElement.dataset.intro;

  // Birleşen logo, sahne hazır olana kadar bekler
  await Promise.race([built.finished, stop]);
  await Promise.race([ready, wait(2500), stop]);
  light();

  if (!skipped) {
    // Logo aynı yerde pencereye döner, sonra en geniş yerinden içine girilir. Büyüme her an aynı oranda olsun diye üslü
    const last = Math.max(w / core.size[0], h / core.size[1]);
    const from = [box.left + core.at[0] * unit - w / 2, box.top - door.getBoundingClientRect().top + core.at[1] * unit - h / 2];
    const steps = 32;
    const frames = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const k = t * t * (3 - 2 * t);
      const scale = unit * (last / unit) ** k;
      const points = outline.map(([x, y]) => {
        const px = w / 2 + from[0] * (1 - k) + (x - core.at[0]) * scale;
        const py = h / 2 + from[1] * (1 - k) + (y - core.at[1]) * scale;
        return `${px.toFixed(1)}px ${py.toFixed(1)}px`;
      });
      return { clipPath: `polygon(evenodd, ${points.join(', ')})` };
    });
    run(door, frames, { duration: 1500, delay: 420 });
    run(mark, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 });
    run(glow, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 180, easing: 'ease-in-out' });
    for (const animation of shown) animation.play();
    await Promise.race([Promise.all(shown.map((animation) => animation.finished)), stop]);
  }

  for (const name of signals) removeEventListener(name, skip);
  for (const animation of running) animation.cancel();
  if (skipped) door.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' });
}
