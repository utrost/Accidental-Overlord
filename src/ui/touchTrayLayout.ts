export function createTouchTrayLayout(width: number, height: number, actionCount: number, tabCount = 5, textScale=1) {
  const gap = 4, left = 10, available = width - left * 2;
  const columns = Math.max(1, Math.min(actionCount || 1, Math.floor(available / (48*textScale))));
  const rows = Math.max(1, Math.ceil(actionCount / columns));
  const actionWidth = Math.floor(available / columns);
  const tabWidth = Math.floor(available / tabCount);
  const rowHeight=Math.ceil(48*textScale);
  const actionTop = height - rowHeight - rows * rowHeight;
  return {
    helperY: actionTop - 34,
    actions: Array.from({ length: actionCount }, (_, index) => ({ x: left + index % columns * actionWidth, y: actionTop + Math.floor(index / columns) * rowHeight, width: actionWidth - gap, height: rowHeight-4 })),
    tabs: Array.from({ length: tabCount }, (_, index) => ({ x: left + index * tabWidth, y: height - rowHeight-2, width: tabWidth - gap, height: rowHeight-4 })),
  };
}
