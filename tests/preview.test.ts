import { describe, expect, test } from 'vitest';
import { answer, type Fetch } from '../server/preview';

const LINK = 'https://example.com/preview.mp3';

/** A stand-in for Deezer that always gives the same answer. */
const deezer = (body: unknown, ok = true): Fetch => async () => ({ ok, json: async () => body });

describe('the preview endpoint', () => {
  test('returns only the preview link of a known track', async () => {
    const reply = await answer('/api/preview/123', deezer({ id: 123, title: 'Secret Title', preview: LINK }));
    expect(reply).toEqual({ status: 200, body: { preview: LINK } });
  });

  test('asks Deezer for the requested track', async () => {
    const asked: string[] = [];
    await answer('/api/preview/123', async (url) => {
      asked.push(url);
      return { ok: true, json: async () => ({ preview: LINK }) };
    });
    expect(asked).toEqual(['https://api.deezer.com/track/123']);
  });

  test('an unknown track, which Deezer answers with HTTP 200 and an error, has no preview', async () => {
    const reply = await answer('/api/preview/123', deezer({ error: { type: 'DataException', code: 800 } }));
    expect(reply).toEqual({ status: 200, body: { preview: null } });
  });

  test('a track with an empty preview field has no preview', async () => {
    expect(await answer('/api/preview/123', deezer({ preview: '' }))).toEqual({ status: 200, body: { preview: null } });
  });

  test('a busy or unreachable Deezer is an error and not a missing preview', async () => {
    const busy = deezer({ error: { type: 'Exception', message: 'Quota limit exceeded', code: 4 } });
    const offline: Fetch = async () => {
      throw new TypeError('fetch failed');
    };
    for (const fetchTrack of [busy, offline, deezer({}, false)]) {
      expect((await answer('/api/preview/123', fetchTrack))?.status).toBe(502);
    }
  });

  test('refuses a track id that is not a number', async () => {
    expect((await answer('/api/preview/12a', deezer({ preview: LINK })))?.status).toBe(400);
  });

  test('leaves every other path to the app', async () => {
    expect(await answer('/src/App.tsx', deezer({ preview: LINK }))).toBeNull();
  });
});
