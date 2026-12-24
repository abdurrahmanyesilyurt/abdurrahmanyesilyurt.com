// Projelerin sayfadaki sırası ve ekran görüntüleri. Görüntüsü olan projeler büyük gösterilir,
// kalanlar (açık kaynak) cv.ts'teki sırayla liste hâlinde durur.
import type { ImageMetadata } from 'astro';
import { cv, type Project } from '../data/cv';
import ecoasistan from '../assets/urunler/ecoasistan.webp';
import ecoyazilim from '../assets/urunler/ecoyazilim.webp';
import ecoyazilimPhone from '../assets/urunler/ecoyazilim-telefon.webp';
import ekonazKarbon from '../assets/urunler/ekonaz-karbon.webp';
import kobeder from '../assets/urunler/kobeder.webp';
import nakliyekoop from '../assets/urunler/nakliyekoop.webp';
import zenmiral from '../assets/urunler/zenmiral.webp';

interface Shot {
  /** cv.projects içindeki ad */
  name: string;
  image: ImageMetadata;
  phone?: ImageMetadata;
  /** Tam genişlikte durur; diğerleri ikişer ikişer yan yana */
  wide?: boolean;
}

const shots: Shot[] = [
  { name: 'EcoYazılım', image: ecoyazilim, phone: ecoyazilimPhone, wide: true },
  { name: 'Ecoasistan', image: ecoasistan },
  { name: 'Zenmiral', image: zenmiral },
  { name: 'KOBEDER', image: kobeder, wide: true },
  { name: 'Ekonaz Karbon', image: ekonazKarbon },
  { name: 'NakliyeKoop', image: nakliyekoop },
];

export const shown: (Shot & { project: Project })[] = shots.map((shot) => {
  const project = cv.projects.find((item) => item.name === shot.name);
  if (!project) throw new Error(`showcase.ts: cv.ts içinde "${shot.name}" adlı proje yok`);
  return { ...shot, project };
});

export const listed: Project[] = cv.projects.filter((project) => !shots.some((shot) => shot.name === project.name));
