import { describe, expect, it } from 'vitest';
import { jobPosting, salaryOf } from './alert-pages';
import { HOT_ALERTS } from './hot-alerts';

const v = (a: Parameters<typeof salaryOf>[0]) => (salaryOf(a) as { value: Record<string, unknown> } | null)?.value;

describe('salaryOf', () => {
  it('reads pay ranges written in the alert', () => {
    expect(v({ roles: [{ title: 'Posts', points: ['Lecturer in DIET 104 · pay ₹54,060 to ₹1,40,540', 'Lecturer in SCERT 10 · pay ₹57,700 to ₹1,82,400'] }] }))
      .toEqual({ '@type': 'QuantitativeValue', minValue: 54060, maxValue: 182400, unitText: 'MONTH' });
    expect(v({ roles: [{ title: 'Posts', points: ['Technical Assistant: Pay Level 5 (Rs 29,200 to 92,300)'] }] }))
      .toEqual({ '@type': 'QuantitativeValue', minValue: 29200, maxValue: 92300, unitText: 'MONTH' });
    expect(v({ roles: [{ title: 'Station Master · Level 6, starting basic pay ₹35,400', points: [] }] }))
      .toEqual({ '@type': 'QuantitativeValue', value: 35400, unitText: 'MONTH' });
    expect(v({ roles: [{ title: 'Ops', points: ['CTC up to ₹2 LPA, based on skills'] }] }))
      .toEqual({ '@type': 'QuantitativeValue', maxValue: 200000, unitText: 'YEAR' });
  });
  it('gives nothing when the alert has no pay line (no guessing)', () => {
    expect(salaryOf({ roles: [{ title: 'Who can apply', points: ['Fee ₹1,000 per post', 'Age 18 to 44'] }] })).toBeNull();
  });
});

describe('jobPosting', () => {
  it('adds the city for a one-city job and keeps state-wide posts to the state', () => {
    const job = HOT_ALERTS.find((a) => jobPosting(a) !== null && /^[A-Za-z]+$/.test(a.location) && !/^(Telangana|Andhra Pradesh)$/.test(a.location));
    if (job) expect(JSON.stringify(jobPosting(job))).toContain(`"addressLocality":"${job.location}"`);
    const state = HOT_ALERTS.find((a) => !a.update && a.location === 'Andhra Pradesh' && !/fellowship|scholarship/i.test(a.company));
    if (state) expect(JSON.stringify(jobPosting(state))).not.toContain('addressLocality');
  });
});
