import type Phaser from 'phaser';

export const cellarPalette = {
  earth: 0x73513b, earthLight: 0x9a7650, earthDark: 0x49342d,
  rock: 0x49424d, rockLight: 0x69616b, rockDark: 0x302b36,
  wood: 0x99633c, woodLight: 0xc3915a, woodDark: 0x573925,
  straw: 0xc9a650, strawLight: 0xefd184, turnip: 0xeee0c3,
  leaf: 0x83a65f, blue: 0x74b9d1, blueLight: 0xd4edf0, blueDark: 0x355264,
  purple: 0xa98ac4, purpleLight: 0xd7bce9, purpleDark: 0x624a76,
};
type G = Phaser.GameObjects.Graphics;
export type ArtPoint = readonly [number, number];
export function polygon(g: G, points: readonly ArtPoint[], color: number, alpha = 1) {
  g.fillStyle(color, alpha).fillPoints(points.map(([x, y]) => ({ x, y })), true);
}
export function line(g: G, points: readonly ArtPoint[], color: number, width = 1, alpha = 1) {
  g.lineStyle(width, color, alpha).beginPath();
  points.forEach(([x, y], index) => index ? g.lineTo(x, y) : g.moveTo(x, y));
  g.strokePath();
}
export function diamond(g: G, x: number, y: number, w: number, h: number, color: number, alpha = 1) {
  polygon(g, [[x, y - h / 2], [x + w / 2, y], [x, y + h / 2], [x - w / 2, y]], color, alpha);
}
export function timber(g: G, x: number, y: number, w: number, h: number) {
  polygon(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cellarPalette.woodDark);
  polygon(g, [[x, y], [x + w - 2, y - 2], [x + w - 2, y + h - 2], [x, y + h]], cellarPalette.wood);
  line(g, [[x + 1, y + 1], [x + 1, y + h - 2]], cellarPalette.woodLight, 1.5);
}
export function drawCellarTile(g: G, x: number, y: number, kind: 'rock' | 'dug' | 'heart', variation: number) {
  const p = cellarPalette;
  if (kind === 'rock') {
    diamond(g, x, y + 3, 58, 30, p.rockDark);
    diamond(g, x, y - 3, 57, 29, p.rock);
    polygon(g, [[x - 28, y - 3], [x, y - 17], [x + 10, y - 7], [x - 4, y + 3]], p.rockLight, 0.22);
    polygon(g, [[x - 4, y + 3], [x + 28, y - 3], [x, y + 11]], p.rockDark, 0.22);
    if (variation % 11 === 0) {
      polygon(g, [[x - 11, y - 3], [x - 4, y - 12], [x + 6, y - 9], [x + 11, y - 3], [x, y + 2]], p.rockLight);
      polygon(g, [[x - 4, y - 12], [x + 6, y - 9], [x, y + 2]], 0x827a7d, 0.6);
    }
    if (variation % 17 === 0) line(g, [[x - 12, y - 10], [x - 7, y - 5], [x - 8, y], [x - 3, y + 4]], p.earthDark, 2);
  } else {
    diamond(g, x, y + 1, 58, 30, p.earthDark);
    diamond(g, x, y, 56, 28, kind === 'heart' ? 0x8e6745 : p.earth);
    polygon(g, [[x - 26, y], [x, y - 13], [x + 17, y - 4], [x - 3, y + 4]], p.earthLight, 0.25);
    if (variation % 7 === 0) line(g, [[x - 12, y + 1], [x - 5, y + 5], [x + 2, y + 2]], 0xb38f64, 1, 0.4);
  }
}
export function drawTurnipCrate(g: G, x: number, y: number) {
  const p = cellarPalette;
  g.fillStyle(0x211c22, 0.45).fillEllipse(x, y + 4, 51, 17);
  polygon(g, [[x - 23, y - 14], [x + 1, y - 26], [x + 24, y - 15], [x, y - 2]], p.woodDark);
  polygon(g, [[x - 23, y - 14], [x, y - 2], [x, y + 11], [x - 23, y - 1]], p.wood);
  polygon(g, [[x, y - 2], [x + 24, y - 15], [x + 24, y - 2], [x, y + 11]], p.woodDark);
  for (let i = 0; i < 3; i++) {
    line(g, [[x - 22, y - 11 + i * 4], [x - 1, y + i * 4]], p.woodLight, 2);
    line(g, [[x + 2, y + i * 4], [x + 23, y - 11 + i * 4]], p.wood, 2);
  }
  line(g, [[x - 18, y - 11], [x - 18, y + 1]], p.woodDark, 3);
  line(g, [[x + 18, y - 12], [x + 18, y + 1]], p.woodLight, 3);
  for (const [dx, dy] of [[-11, -16], [1, -21], [12, -15], [0, -10]]) {
    polygon(g, [[x + dx - 6, y + dy], [x + dx - 4, y + dy - 7], [x + dx + 3, y + dy - 8], [x + dx + 7, y + dy - 2], [x + dx + 1, y + dy + 5]], p.turnip);
    polygon(g, [[x + dx - 4, y + dy - 1], [x + dx + 7, y + dy - 2], [x + dx + 1, y + dy + 5]], 0xb99bbd);
    polygon(g, [[x + dx, y + dy - 6], [x + dx - 5, y + dy - 17], [x + dx + 1, y + dy - 14], [x + dx + 7, y + dy - 19], [x + dx + 4, y + dy - 8]], p.leaf);
    line(g, [[x + dx, y + dy - 7], [x + dx + 1, y + dy - 14]], 0xc2d796, 1.5);
  }
}
export function drawVillageEntry(g: G, x: number, y: number) {
  const p = cellarPalette;
  diamond(g, x, y + 4, 45, 23, p.blueDark);
  line(g, [[x - 15, y - 5], [x + 2, y + 4], [x + 17, y - 3]], p.blueLight, 3, 0.65);
  timber(g, x - 23, y - 35, 6, 37); timber(g, x + 16, y - 35, 6, 37);
  timber(g, x - 25, y - 39, 50, 7);
  line(g, [[x + 23, y - 36], [x + 23, y - 10]], p.blueDark, 2);
  polygon(g, [[x + 24, y - 35], [x + 42, y - 31], [x + 37, y - 22], [x + 24, y - 24]], p.blue);
  polygon(g, [[x + 28, y - 32], [x + 34, y - 30], [x + 29, y - 26]], p.blueLight);
}
export function drawFighter(g: G, x = 0, y = 0) {
  const p = cellarPalette;
  g.fillStyle(0x161b20, 0.35).fillEllipse(x, y + 1, 30, 11);
  g.fillStyle(p.blueDark).fillEllipse(x, y, 26, 9);
  polygon(g, [[x - 7, y - 9], [x - 8, y - 1], [x - 2, y - 1], [x, y - 10], [x + 6, y - 1], [x + 11, y - 2], [x + 6, y - 14]], 0x35434d);
  polygon(g, [[x - 9, y - 26], [x + 6, y - 28], [x + 11, y - 13], [x - 6, y - 10]], p.blue);
  polygon(g, [[x - 9, y - 26], [x - 1, y - 21], [x - 6, y - 10]], p.blueDark);
  polygon(g, [[x - 5, y - 38], [x + 4, y - 40], [x + 9, y - 32], [x + 5, y - 26], [x - 5, y - 28], [x - 8, y - 34]], 0xa7bac4);
  polygon(g, [[x - 5, y - 38], [x + 4, y - 40], [x + 2, y - 31], [x - 8, y - 34]], p.blueLight);
  line(g, [[x - 4, y - 31], [x + 7, y - 32]], p.blueDark, 2);
  polygon(g, [[x - 15, y - 26], [x - 4, y - 23], [x - 5, y - 11], [x - 12, y - 7], [x - 19, y - 17]], p.blueLight);
  polygon(g, [[x - 15, y - 26], [x - 13, y - 11], [x - 19, y - 17]], p.blue);
  line(g, [[x - 13, y - 23], [x - 12, y - 12]], p.woodLight, 2);
  line(g, [[x + 12, y - 16], [x + 19, y - 35]], p.blueLight, 3);
  line(g, [[x + 10, y - 23], [x + 18, y - 20]], p.woodLight, 3);
}
export function drawRat(g: G, x = 0, y = 0) {
  const p = cellarPalette;
  g.fillStyle(0x211c22, 0.4).fillEllipse(x, y + 2, 32, 10);
  line(g, [[x - 12, y - 2], [x - 20, y - 2], [x - 25, y - 6], [x - 23, y - 11]], 0xc48fa9, 2.5);
  polygon(g, [[x - 13, y - 1], [x - 11, y - 11], [x - 2, y - 15], [x + 8, y - 11], [x + 18, y - 4], [x + 10, y + 1], [x - 6, y + 3]], p.purple);
  polygon(g, [[x - 11, y - 11], [x - 2, y - 15], [x + 8, y - 11], [x - 3, y - 6]], p.purpleLight);
  polygon(g, [[x - 3, y - 6], [x + 18, y - 4], [x + 10, y + 1], [x - 6, y + 3]], p.purpleDark);
  g.fillStyle(p.purpleDark).fillCircle(x + 5, y - 13, 5);
  g.fillStyle(0xe0abc2).fillCircle(x + 5, y - 13, 2.5);
  g.fillStyle(p.turnip).fillCircle(x + 12, y - 7, 2);
  g.fillStyle(0x30232f).fillCircle(x + 13, y - 7, 1);
  g.fillStyle(0xdfb0ba).fillCircle(x + 18, y - 4, 2);
  line(g, [[x + 15, y - 3], [x + 23, y - 5]], p.purpleLight, 1);
  line(g, [[x + 15, y - 2], [x + 22, y + 1]], p.purpleLight, 1);
  line(g, [[x - 6, y + 2], [x - 5, y + 5]], 0xc48fa9, 2);
  line(g, [[x + 7, y + 1], [x + 9, y + 4]], 0xc48fa9, 2);
}

export function drawThief(g: G) {
  const p = cellarPalette;
  g.fillStyle(0x18232b, .4).fillEllipse(0, 2, 29, 10);
  g.fillStyle(p.blueDark).fillEllipse(0, 1, 25, 8);
  polygon(g, [[-4, -17], [-10, -3], [-5, 0], [1, -9], [5, 0], [10, -2], [7, -19]], 0x273e50);
  polygon(g, [[-9, -27], [3, -30], [11, -6], [-12, -7]], 0x5795af);
  polygon(g, [[-9, -27], [-3, -21], [-6, -8], [-12, -7]], p.blueDark);
  polygon(g, [[-5, -39], [3, -37], [9, -27], [4, -20], [-7, -24], [-11, -31]], p.blueDark);
  polygon(g, [[-5, -39], [3, -37], [-1, -29], [-11, -31]], p.blue);
  polygon(g, [[-4, -30], [5, -30], [3, -25], [-3, -25]], 0xe3c3a0);
  line(g, [[-3, -28], [4, -28]], 0x21313e, 2);
  polygon(g, [[9, -19], [17, -20], [22, -11], [17, -4], [8, -5], [5, -11]], p.woodLight);
  polygon(g, [[15, -19], [22, -11], [17, -4], [14, -6]], p.wood);
  line(g, [[10, -19], [17, -20]], p.woodDark, 3);
  line(g, [[-10, -18], [-16, -9]], p.blueLight, 2);
}
export function drawScout(g: G) {
  const p = cellarPalette;
  g.fillStyle(0x18232b, .4).fillEllipse(0, 2, 29, 10);
  g.fillStyle(p.blueDark).fillEllipse(0, 1, 25, 8);
  polygon(g, [[-6, -14], [-8, -1], [-3, 0], [1, -10], [6, 0], [11, -2], [6, -15]], 0x35434d);
  polygon(g, [[-9, -27], [5, -28], [10, -12], [-9, -9]], 0x8ebfd0);
  polygon(g, [[-7, -33], [5, -33], [7, -27], [0, -23], [-7, -27]], 0xe3c3a0);
  polygon(g, [[-9, -38], [5, -39], [10, -33], [-13, -30]], p.blueDark);
  polygon(g, [[-9, -38], [5, -39], [2, -33], [-13, -30]], p.blue);
  line(g, [[-14, -31], [11, -33]], p.blueLight, 2);
  line(g, [[13, -10], [16, -31]], p.woodLight, 3);
  polygon(g, [[15, -43], [12, -36], [17, -30], [21, -36], [19, -41], [17, -37]], 0xe4a454);
  polygon(g, [[16, -38], [15, -34], [18, -32], [19, -35]], 0xffe0a3);
  line(g, [[-8, -20], [-20, -5]], p.blueLight, 2);
  polygon(g, [[-20, -6], [-23, -2], [-17, -3]], p.blueDark);
  line(g, [[-5, -23], [6, -15]], p.wood, 3);
}
export function drawInspector(g: G) {
  const p = cellarPalette;
  g.fillStyle(0x18232b, .4).fillEllipse(0, 2, 31, 10);
  g.fillStyle(p.blueDark).fillEllipse(0, 1, 27, 8);
  polygon(g, [[-7, -12], [-7, 0], [-1, 1], [0, -9], [4, 1], [11, 0], [8, -12]], 0x35434d);
  polygon(g, [[-12, -28], [9, -28], [10, -9], [-12, -9]], 0x94c4cf);
  polygon(g, [[-12, -28], [-3, -23], [-4, -9], [-12, -9]], p.blueDark);
  polygon(g, [[-5, -37], [6, -37], [7, -29], [-3, -27], [-7, -31]], 0xe3c3a0);
  polygon(g, [[-8, -42], [7, -42], [8, -36], [-8, -36]], p.blueDark);
  line(g, [[-11, -36], [12, -36]], p.blueLight, 2);
  line(g, [[-3, -32], [2, -32], [5, -32]], p.blueDark, 1.5);
  polygon(g, [[3, -27], [19, -25], [17, -8], [1, -10]], p.woodDark);
  polygon(g, [[5, -25], [17, -23], [15, -11], [3, -12]], 0xf2e5c8);
  line(g, [[8, -21], [14, -20]], p.blueDark, 1);
  line(g, [[7, -17], [13, -16]], p.blueDark, 1);
  polygon(g, [[9, -28], [14, -27], [14, -23], [9, -24]], p.woodLight);
  timber(g, -19, -18, 7, 9);
}
export function drawGoblin(g: G) {
  const p = cellarPalette;
  g.fillStyle(0x211c22, .4).fillEllipse(0, 3, 32, 11);
  g.fillStyle(p.purpleDark).fillEllipse(0, 2, 29, 9);
  polygon(g, [[-7, -10], [-12, -1], [-5, 1], [-1, -7], [5, 1], [13, 0], [7, -13]], 0x516b3d);
  polygon(g, [[-9, -21], [6, -24], [12, -9], [-9, -7]], p.purpleDark);
  polygon(g, [[-9, -21], [-3, -18], [-6, -8], [-9, -7]], p.purple);
  polygon(g, [[-8, -31], [4, -35], [13, -29], [10, -19], [-2, -17], [-11, -23]], 0x8fae63);
  polygon(g, [[-8, -31], [4, -35], [7, -28], [-3, -26]], 0xc2d796);
  polygon(g, [[-8, -29], [-19, -31], [-11, -21]], 0x8fae63);
  polygon(g, [[10, -29], [20, -32], [13, -22]], 0x8fae63);
  line(g, [[-15, -29], [-10, -25]], 0x516b3d, 1.5);
  g.fillStyle(0xf2e5c8).fillCircle(0, -26, 2).fillCircle(9, -27, 2);
  g.fillStyle(0x30232f).fillCircle(1, -26, 1).fillCircle(10, -27, 1);
  polygon(g, [[3, -23], [8, -23], [6, -18]], 0xe5ddb5);
  line(g, [[13, -9], [23, -24]], p.woodLight, 3);
  polygon(g, [[19, -25], [28, -32], [24, -20]], 0xb8c9cb);
}

export function drawTreasury(g: G, x: number, y: number) {
  const p = cellarPalette;
  g.fillStyle(0x211c22, .3).fillEllipse(x, y + 2, 37, 13);
  polygon(g, [[x - 16, y - 9], [x - 9, y - 15], [x, y - 12], [x + 2, y - 3], [x - 4, y + 2], [x - 15, y - 1]], p.wood);
  polygon(g, [[x - 14, y - 10], [x - 9, y - 14], [x - 2, y - 11], [x - 3, y - 5]], p.woodLight);
  line(g, [[x - 13, y - 14], [x - 5, y - 13]], p.woodDark, 3);
  polygon(g, [[x + 4, y - 18], [x + 10, y - 18], [x + 13, y - 11], [x + 12, y - 1], [x + 3, y], [x, y - 9]], 0xad866a);
  polygon(g, [[x + 4, y - 18], [x + 8, y - 18], [x + 5, y - 2], [x + 3, y]], 0xd2b18d);
  g.fillStyle(p.woodDark).fillEllipse(x + 7, y - 18, 9, 4);
  g.fillStyle(0xf2c84b).fillEllipse(x - 1, y + 1, 9, 4).fillEllipse(x + 4, y + 4, 8, 4).fillEllipse(x - 3, y - 1, 7, 4);
  line(g, [[x - 4, y - 2], [x + 1, y - 2]], 0xffe5a1, 1);
}
export function drawLair(g: G, x: number, y: number, occupied: boolean) {
  const p = cellarPalette;
  diamond(g, x, y + 1, 43, 22, p.woodDark);
  diamond(g, x, y - 1, 37, 18, p.straw);
  diamond(g, x, y - 2, 28, 12, 0x8b713d);
  for (const [dx, dy] of [[-15, 0], [-8, 4], [8, 3], [13, -2]]) line(g, [[x + dx - 3, y + dy - 3], [x + dx + 3, y + dy + 1]], p.strawLight, 1.5);
  if (occupied) {
    polygon(g, [[x - 12, y - 3], [x + 1, y - 9], [x + 14, y - 2], [x + 1, y + 5]], p.purpleDark);
    line(g, [[x - 6, y - 3], [x + 3, y + 1], [x + 9, y - 2]], p.purple, 2);
  } else {
    polygon(g, [[x - 11, y - 5], [x - 3, y - 9], [x + 4, y - 5], [x - 4, y - 1]], p.turnip);
    line(g, [[x - 4, y + 1], [x + 7, y - 4]], p.strawLight, 1.5);
  }
}
export function drawDoor(g: G, x: number, y: number, open: boolean) {
  const p = cellarPalette;
  g.fillStyle(0x211c22, .3).fillEllipse(x, y + 3, 45, 15);
  timber(g, x - 18, y - 27, 5, 30); timber(g, x + 14, y - 27, 5, 30);
  timber(g, x - 20, y - 31, 41, 6);
  const points: ArtPoint[] = open
    ? [[x - 13, y - 26], [x - 31, y - 18], [x - 31, y + 5], [x - 13, y - 1]]
    : [[x - 13, y - 26], [x + 14, y - 26], [x + 14, y + 1], [x - 13, y + 1]];
  polygon(g, points, open ? p.woodDark : p.wood);
  if (open) {
    line(g, [[x - 15, y - 24], [x - 29, y - 17], [x - 29, y + 2]], p.woodLight, 2);
    line(g, [[x - 16, y - 5], [x - 29, y - 15]], p.wood, 3);
  } else {
    for (const dx of [-5, 4]) line(g, [[x + dx, y - 24], [x + dx, y - 1]], p.woodDark, 1);
    line(g, [[x - 11, y - 22], [x + 12, y - 1]], p.woodLight, 3);
    line(g, [[x - 13, y - 19], [x - 6, y - 19]], 0xa7bac4, 3);
    line(g, [[x - 13, y - 3], [x - 6, y - 3]], 0xa7bac4, 3);
    g.fillStyle(0xf2c84b).fillCircle(x + 8, y - 12, 2);
  }
}
export function drawTrap(g: G, x: number, y: number, armed: boolean) {
  const p = cellarPalette;
  diamond(g, x, y + 2, 40, 20, p.woodDark);
  diamond(g, x, y, 37, 18, p.wood);
  line(g, [[x - 16, y], [x, y + 8], [x + 16, y]], p.woodLight, 2);
  for (const [dx, dy] of [[-9, 0], [0, -4], [9, 0], [0, 5]]) {
    if (armed) {
      polygon(g, [[x + dx - 4, y + dy], [x + dx + 1, y + dy - 15], [x + dx + 5, y + dy]], 0xb7c4c6);
      polygon(g, [[x + dx + 1, y + dy - 15], [x + dx + 2, y + dy], [x + dx - 4, y + dy]], 0xe3e8d9);
    } else line(g, [[x + dx - 4, y + dy], [x + dx + 3, y + dy - 2]], 0x6f797b, 2);
  }
  if (!armed) line(g, [[x - 6, y - 7], [x + 5, y + 6]], p.woodDark, 2);
}
export function drawGuardNotice(g: G, x: number, y: number) {
  const p = cellarPalette;
  timber(g, x - 3, y - 17, 4, 21);
  polygon(g, [[x - 11, y - 24], [x + 12, y - 23], [x + 11, y - 12], [x - 12, y - 14]], p.woodLight);
  line(g, [[x - 10, y - 22], [x + 10, y - 21]], p.woodDark, 1);
  polygon(g, [[x - 5, y - 17], [x, y - 21], [x + 5, y - 17], [x, y - 14]], p.purpleDark);
  g.fillStyle(p.purpleDark).fillCircle(x - 6, y - 21, 1.5).fillCircle(x + 6, y - 21, 1.5);
}
