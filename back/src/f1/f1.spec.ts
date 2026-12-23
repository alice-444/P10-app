import { driverForm, isFinished } from './f1.stats';
import { JolpicaClient } from './jolpica.client';

describe('driverForm', () => {
  it('calcule moyenne, podiums et meilleurs tours', () => {
    const line = { pilotId: 'a', isDNF: false, fastestLapRank: null };
    const form = driverForm([
      { ...line, position: 1, fastestLapRank: 1 },
      { ...line, position: 10 },
      { ...line, position: 3, isDNF: true },
    ]);
    expect(form.previousRaces).toEqual([1, 10, 3]);
    expect(form.averagePosition).toBeCloseTo(14 / 3);
    expect(form.podiums).toBe(1);
    expect(form.fastestLaps).toBe(1);
  });
});

describe('isFinished', () => {
  const now = new Date('2026-03-08T07:00:00Z');
  it('attend 2 h après le départ', () => {
    expect(isFinished('2026-03-08', '04:00:00Z', now)).toBe(true);
    expect(isFinished('2026-03-08', '06:00:00Z', now)).toBe(false);
  });
});

describe('JolpicaClient', () => {
  afterEach(() => jest.restoreAllMocks());

  it('espace les appels et respecte Retry-After', async () => {
    const times: number[] = [];
    jest.spyOn(global, 'fetch').mockImplementation(async () => {
      times.push(Date.now());
      return times.length === 1
        ? new Response('', { status: 429, headers: { 'retry-after': '2' } })
        : new Response('{}');
    });
    const client = new JolpicaClient();

    await Promise.all([client.get('a.json'), client.get('b.json')]);

    expect(times).toHaveLength(3);
    expect(times[1] - times[0]).toBeGreaterThanOrEqual(1990);
    expect(times[2] - times[1]).toBeGreaterThanOrEqual(990);
  }, 10000);
});
