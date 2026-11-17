export function createViewportLayout(width: number, height: number) {
  const compact = width < 700 || height < 720;
  const sidebar = width >= 700;
  const hudWidth = sidebar ? Math.min(compact ? 310 : 500, Math.floor(width * 0.38)) : width - 20;
  const mapX = sidebar ? hudWidth + 20 : 0;
  const mapY = sidebar ? 0 : Math.min(180, height * 0.28);
  const controlsHeight = compact ? 116 : 66;
  return {
    compact, sidebar, short: height < 500, width, height, hudWidth,
    map: { x: mapX, y: mapY, width: Math.max(1, width - mapX), height: Math.max(1, height - mapY - controlsHeight) },
    defaultZoom: compact ? 0.65 : 0.95,
  };
}
