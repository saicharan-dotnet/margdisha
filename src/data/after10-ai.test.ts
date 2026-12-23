import { describe, expect, it } from 'vitest';
import { LANES, OUTLOOK } from './after10-ai';
import { guideFor } from './guides';

describe('after 10th AI map', () => {
  it('links only to guide pages that exist', () => {
    for (const l of LANES) {
      for (const [r] of l.links) expect(guideFor(r), r).toBeTruthy();
      if (l.joinRoute) expect(guideFor(l.joinRoute), l.joinRoute).toBeTruthy();
    }
  });
  it('tags every job with a known outlook', () => {
    for (const l of LANES) for (const j of l.jobs) expect(OUTLOOK[j.ai], j.name).toBeTruthy();
  });
});
