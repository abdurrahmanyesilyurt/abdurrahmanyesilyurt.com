// Açılış: ad karanlıkta belirir, iki kelimenin arasından bir ışık çizgisi doğar, çizgi kapı gibi açılır,
// kelimeler iki yana itilir, kapı bütün ekrana yayılırken ad yerine iner. İlk dokunuşta biter.

const out = 'cubic-bezier(0.16, 1, 0.3, 1)';
const inOut = 'cubic-bezier(0.76, 0, 0.24, 1)';

interface Parts {
  /** Sahneyi tutan, kesilerek açılan kutu */
  door: HTMLElement;
  /** Kapı aralanırken içini dolduran ışık */
  glow: HTMLElement;
  /** Adın iki kelimesi; her birinin içinde aşağıdan çıkan bir parça var */
  words: HTMLElement[];
  /** Sonradan çıkan satırlar: menü, unvan, ürün listesi */
  lines: HTMLElement[];
}

export async function playIntro({ door, glow, words, lines }: Parts, ready: Promise<unknown>, light: () => void) {
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  // Kelimelerin eni yazı tipine bağlı
  await Promise.race([document.fonts.ready, wait(900)]);

  const w = innerWidth;
  const h = door.offsetHeight;
  const [a, b] = words.map((word) => word.getBoundingClientRect());
  const pad = a.left;
  const gap = Math.max(16, w * 0.014);
  const beside = a.width + b.width + 2 * (gap + pad) < w;

  // Işık çizgisi ve pencere: yan yana kelimelerin arasında dikey, alt altaysa yatay
  const start = (w - a.width - b.width - 2 * gap) / 2;
  const slit = beside ? start + a.width + gap : w / 2;
  const box = (left: number, right: number, height: number) => {
    const y = ((h - height) / 2).toFixed(1);
    return `inset(${y}px ${(w - right).toFixed(1)}px ${y}px ${left.toFixed(1)}px)`;
  };
  const none = beside ? box(slit - 1.5, slit + 1.5, 0) : box(slit, slit, 3);
  const line = beside ? box(slit - 1.5, slit + 1.5, a.height * 1.5) : box(pad, w - pad, 3);
  const frame = beside ? box(pad + a.width + gap, w - pad - b.width - gap, h * 0.56) : box(pad, w - pad, h * 0.42);

  const at = (x: number, y: number, from: DOMRect) => `translate(${(x - from.left).toFixed(1)}px, ${(y - from.top).toFixed(1)}px)`;
  const middle = (h - a.height) / 2;
  const [aStart, aSide, bStart, bSide] = beside
    ? [at(start, middle, a), at(pad, middle, a), at(slit + gap, middle, b), at(w - pad - b.width, middle, b)]
    : [
        at((w - a.width) / 2, h / 2 - gap - a.height, a),
        at(pad, h * 0.29 - gap - a.height, a),
        at((w - b.width) / 2, h / 2 + gap, b),
        at(w - pad - b.width, h * 0.71 + gap, b),
      ];

  const running: Animation[] = [];
  const run = (element: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    const animation = element.animate(frames, { fill: 'both', ...options });
    running.push(animation);
    return animation;
  };

  let skipped = false;
  const skip = () => {
    skipped = true;
    for (const animation of running) animation.finish();
  };
  const signals = ['pointerdown', 'wheel', 'keydown', 'touchstart'] as const;
  for (const name of signals) addEventListener(name, skip, { passive: true });

  const total = 2300;
  const travel = (from: string, side: string): Keyframe[] => [
    { transform: from, easing: inOut },
    { transform: side, offset: 0.42, easing: 'linear' },
    { transform: side, offset: 0.5, easing: inOut },
    { transform: 'none' },
  ];
  const second = [
    run(words[0], travel(aStart, aSide), { duration: total }),
    run(words[1], travel(bStart, bSide), { duration: total }),
  ];
  for (const animation of second) animation.pause();

  words.forEach((word, i) =>
    run(
      word.firstElementChild!,
      [
        { transform: 'translateY(112%)', clipPath: 'inset(-10% -5% 112% -5%)' },
        { transform: 'none', clipPath: 'inset(-10% -5% -25% -5%)' },
      ],
      { duration: 900, delay: 80 + i * 90, easing: out },
    ),
  );
  run(glow, [{ opacity: 1 }, { opacity: 1 }], { duration: 1 });
  const opened = run(door, [{ clipPath: none }, { clipPath: line }], { duration: 620, delay: 620, easing: out });
  const hidden = lines.map((element, i) =>
    run(
      element,
      [
        { transform: 'translateY(105%)', clipPath: 'inset(0 -2% 105% -2%)' },
        { transform: 'none', clipPath: 'inset(0 -2% -20% -2%)' },
      ],
      { duration: 900, delay: total * 0.78 + i * 45, easing: out },
    ),
  );
  for (const animation of hidden) animation.pause();
  delete document.documentElement.dataset.intro;

  // Işık çizgisi, sahne hazır olana kadar bekler
  await opened.finished;
  if (!skipped) await Promise.race([ready, wait(2500)]);

  if (!skipped) {
    run(
      door,
      [
        { clipPath: line, easing: inOut },
        { clipPath: frame, offset: 0.42, easing: 'linear' },
        { clipPath: frame, offset: 0.5, easing: inOut },
        { clipPath: 'inset(0px 0px 0px 0px)' },
      ],
      { duration: total },
    );
    run(glow, [{ opacity: 1 }, { opacity: 0 }], { duration: 650, delay: 260, easing: 'ease-out' });
    for (const animation of [...second, ...hidden]) animation.play();
    setTimeout(light, 380);
  } else {
    light();
  }
  await Promise.all([...second, ...hidden].map((animation) => animation.finished));

  for (const name of signals) removeEventListener(name, skip);
  for (const animation of running) animation.cancel();
}
