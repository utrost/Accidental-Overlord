export type BannerMessageOptions = {
  compact?: boolean;
};

export function createBannerMessageView(message: string, options: BannerMessageOptions = {}): string {
  if (!options.compact) return message;
  return message
    .replace(/Press SPACE for the next wave\./g, 'Tap WAVE for the next wave.')
    .replace(/Press C or RESET/g, 'Tap RESET');
}
