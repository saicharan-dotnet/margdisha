import { describe, expect, it } from 'vitest';
import { shareMessage, shareText, teDate } from './share.mjs';

const a = {
  id: 'x-2026', company: 'TGPSC Group 2 · 783 posts', location: 'Telangana', posted: '2026-12-01', expires: '2026-12-20',
  roles: [{ title: 'Who can apply', points: ['Any degree'] }],
  applyUrl: { label: 'tspsc.gov.in', url: 'https://www.tspsc.gov.in/' }, official: true,
};

describe('shareMessage', () => {
  it('has the facts, the last date and the links', () => {
    const m = shareMessage(a as never);
    expect(m).toContain('*TGPSC Group 2 · 783 posts* (Telangana)');
    expect(m).toContain('20 Dec 2026');
    expect(m).toContain('https://www.tspsc.gov.in/');
    expect(m).toContain('https://margdisha.com/alert/x-2026');
    expect(m).toContain('కొత్త ఉద్యోగ ప్రకటన');
  });
  it('names the date (never today or tomorrow) in last-date posts and has no last date line for updates', () => {
    const m = shareMessage(a as never, 'last', 'today');
    expect(m).toContain(`చివరి తేదీ: ${teDate(a.expires)}!`);
    expect(m).not.toMatch(/today|tomorrow|ఈరోజే|రేపే/i);
    expect(shareMessage({ ...a, update: true } as never)).not.toContain('Last date |');
  });
  it('uses ** for Telegram bold', () => {
    expect(shareText(a as never)).toContain('**TGPSC Group 2 · 783 posts**');
  });
});
