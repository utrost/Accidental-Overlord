/** Shared interface materials. Canvas and HTML use the same named palette. */
export const interfaceTheme = {
  colors: {
    ink: '#f5e7c8', muted: '#d1c6aa', quiet: '#b8b69b',
    forest: '#22372b', deep: '#15281f', raised: '#304936',
    brass: '#d4b476', edge: '#87916b', paper: '#efe1bc',
    darkInk: '#29372a', warning: '#f0cf88', focus: '#fff0ba',
  },
  fonts: { heading: 'Georgia, "Times New Roman", serif', body: 'Arial, Helvetica, sans-serif' },
} as const;

export function installInterfaceTheme(element: HTMLElement) {
  for (const [name, value] of Object.entries(interfaceTheme.colors)) element.style.setProperty(`--ui-${name}`, value);
  for (const [name, value] of Object.entries(interfaceTheme.fonts)) element.style.setProperty(`--ui-${name}-font`, value);
}
