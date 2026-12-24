// Giriş sahnesindeki ekranlar ve kameranın durduğu yerler. Sahneyi çizen: src/scripts/salon.ts
import type { Screen, View } from '../scripts/salon';
import asistan from '../assets/isik/ecoasistan.webp';
import eco from '../assets/isik/ecoyazilim.webp';
import ecoPhone from '../assets/isik/ecoyazilim-telefon.webp';
import karbon from '../assets/isik/ekonaz-karbon.webp';
import kobeder from '../assets/isik/kobeder.webp';
import zenmiral from '../assets/isik/zenmiral.webp';

// Yerler metre cinsinden; kamera ortada ve -z'ye bakıyor. Kaydırınca ilk ekranın içinden geçilir.
export const screens: (Screen & { name: string })[] = [
  { name: 'EcoYazılım', src: eco.src, at: [1.0, 1.9, -3.4], turn: -0.06, size: [5.6, 3.5] },
  { name: 'EcoYazılım', src: ecoPhone.src, at: [5.0, 1.6, -2.6], turn: -0.35, size: [1.36, 2.94] },
  { name: 'KOBEDER', src: kobeder.src, at: [-6.2, 1.35, -8.5], turn: 0.42, size: [6.6, 1.92] },
  { name: 'Ecoasistan', src: asistan.src, at: [10, 6.9, -13], turn: -0.4, size: [5.6, 3.5] },
  { name: 'Zenmiral', src: zenmiral.src, at: [-6.6, 5.3, -14], turn: 0.24, size: [6, 3.75] },
  { name: 'Ekonaz Karbon', src: karbon.src, at: [1.6, 9.4, -20], turn: -0.04, size: [6.4, 4] },
];

export const views: { wide: View; tall: View } = {
  wide: { eye: [0, 1.45, 6.6], look: [0, 1.5, -4], fov: 46 },
  tall: { eye: [0.6, 1.6, 9.6], look: [0.75, 0.4, -4], fov: 58 },
};

/** Listede her ürün bir kez geçer */
export const products = screens.map(({ name }, screen) => ({ name, screen })).filter(({ name }, i, all) => all.findIndex((other) => other.name === name) === i);
