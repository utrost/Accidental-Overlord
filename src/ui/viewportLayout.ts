export function createViewportLayout(width: number, height: number) {
  const compact = width < 700 || height < 720;
  const sidebar = width >= 700;
  const hudWidth = sidebar ? Math.min(compact ? 310 : 500, Math.floor(width * 0.38)) : width - 20;
  const mapX = sidebar ? hudWidth + 20 : 0;
  const mapY = sidebar ? 0 : Math.min(width < 356 ? 144 : 180, height * 0.3);
  // The desktop keyboard legend wraps at narrow sidebar widths.
  const controlsHeight = compact ? (width < 356 ? 190 : 142) : width < 1000 ? 90 : 66;
  return {
    compact, sidebar, short: height < 500, width, height, hudWidth,
    map: { x: mapX, y: mapY, width: Math.max(1, width - mapX), height: Math.max(1, height - mapY - controlsHeight) },
    defaultZoom: compact ? 1.1 : 1.3,
  };
}
