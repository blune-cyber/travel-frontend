import { afterEach, expect, it, vi } from 'vitest';
import { previewBooking } from './booking';
import { request } from './http';
import { destination } from '@/domain/contracts';

afterEach(() => vi.unstubAllGlobals());
it('rejects malformed successful responses', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ title: 'broken' })));
  await expect(request('/destinations', destination.array())).rejects.toMatchObject({
    code: 'INVALID_RESPONSE',
  });
});
it('retains server error status and code', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ code: 'INVALID_REQUEST', message: 'Invalid trip' }, { status: 400 }),
      ),
  );
  await expect(request('/destinations', destination.array())).rejects.toMatchObject({
    code: 'INVALID_REQUEST',
    status: 400,
    message: 'Invalid trip',
  });
});
it('requires an explicitly simulated preview response', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(Response.json({ total: 725, simulated: false })),
  );
  await expect(
    previewBooking({ packageId: 'kyoto', start: '2027-04-09', people: 1 }),
  ).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
});
