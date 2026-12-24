// Bitişik AY logosu, 92 × 90 birimlik çizim. Y'nin sol kolu A'nın sağ bacağıyla ortaktır.
// Sekme ikonu (public/favicon.svg) aynı çizimdir; değişirse ikisi birlikte değişir.

/** Açılışta birleşen parçalar. Birleşince ek yeri görünmesin diye uçları birbirinin altına girer */
export const pieces = {
  left: 'M0 90 30 0H47L17 90Z',
  right: 'M30 0H47L77 90H60Z',
  arm: 'M75 0H92L69.5 67.5H52.5Z',
  bar: 'M20 67.5 25 52.5H52L57 67.5Z',
};

/** Dış çizgi, ardından A'nın içindeki boşluk; tek çokgen olarak kesilebilsin diye ikisi de başladığı yere döner */
export const outline: [number, number][] = [
  [0, 90],
  [30, 0],
  [47, 0],
  [61, 42],
  [75, 0],
  [92, 0],
  [69.5, 67.5],
  [77, 90],
  [60, 90],
  [52.5, 67.5],
  [24.5, 67.5],
  [17, 90],
  [0, 90],
  [29.5, 52.5],
  [47.5, 52.5],
  [38.5, 25.5],
  [29.5, 52.5],
];

/** Logonun en geniş dolu yeri: ortası, eni ve boyu. Pencere buraya sığınca her yer açılmış olur */
export const core = { at: [53, 60], size: [22, 13] };
