export function createTouchTrayLayout(width: number, height: number, actionCount: number, tabCount = 5) {
  const gap = 4, left = 10, available = width - left * 2;
  const columns = Math.max(1, Math.min(actionCount || 1, Math.floor(available / 48)));
  const rows = Math.max(1, Math.ceil(actionCount / columns));
  const actionWidth = Math.floor(available / columns);
  const tabWidth = Math.floor(available / tabCount);
  const actionTop = height - 48 - rows * 48;
  return {
    helperY: actionTop - 34,
    actions: Array.from({ length: actionCount }, (_, index) => ({ x: left + index % columns * actionWidth, y: actionTop + Math.floor(index / columns) * 48, width: actionWidth - gap, height: 44 })),
    tabs: Array.from({ length: tabCount }, (_, index) => ({ x: left + index * tabWidth, y: height - 50, width: tabWidth - gap, height: 44 })),
  };
}
