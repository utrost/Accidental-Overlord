import { describe, expect, it } from 'vitest';
import { createBannerMessageView } from './bannerView';

describe('banner message view', () => {
  it('keeps desktop keyboard copy unchanged', () => {
    expect(createBannerMessageView('Press SPACE for the next wave.', { compact: false })).toBe('Press SPACE for the next wave.');
  });

  it('uses touch button labels for compact wave and reset prompts', () => {
    expect(createBannerMessageView('Wave 1 survived. Press SPACE for the next wave.', { compact: true })).toBe('Wave 1 survived. Tap WAVE for the next wave.');
    expect(createBannerMessageView('The run is over. Press C or RESET before changing the cellar.', { compact: true })).toBe('The run is over. Tap RESET before changing the cellar.');
  });
});
