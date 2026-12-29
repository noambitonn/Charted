import { afterEach, expect, test, vi } from 'vitest';
import { fetchPreview, LOAD_TIMEOUT_MS, Player, type AudioElement, type FetchPreview, type SoundStatus } from '../src/audio/player';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const link = (trackId: number) => `https://example.com/${trackId}.mp3`;

function setup(getPreview: FetchPreview = async (id) => link(id)) {
  const played: string[] = [];
  const statuses: SoundStatus[] = [];
  const clock = { now: 0 };
  const refuse: { error: Error | null } = { error: null };
  const audio: AudioElement = {
    src: '',
    currentTime: 0,
    onended: null,
    pause: () => {},
    play: async () => {
      if (audio.src.startsWith('data:')) return;
      if (refuse.error) throw refuse.error;
      played.push(audio.src);
    },
  };
  const player = new Player(audio, getPreview, (status) => statuses.push(status), () => clock.now);
  return { player, audio, played, statuses, clock, refuse };
}

test('starting a song fetches its link and plays it', async () => {
  const { player, played, statuses } = setup();
  expect(await player.start(1)).toBe('started');
  expect(played).toEqual([link(1)]);
  expect(statuses).toEqual(['loading', 'playing']);
});

test('replay plays the same song from the beginning without a new link', async () => {
  let fetched = 0;
  const { player, audio, played } = setup(async (id) => (fetched++, link(id)));
  await player.start(1);
  audio.currentTime = 12;
  expect(await player.replay()).toBe('started');
  expect(audio.currentTime).toBe(0);
  expect(played).toEqual([link(1), link(1)]);
  expect(fetched).toBe(1);
});

test('replay fetches a new link when the old one may have expired', async () => {
  let fetched = 0;
  const { player, clock } = setup(async (id) => (fetched++, link(id)));
  await player.start(1);
  clock.now = 11 * 60 * 1000;
  expect(await player.replay()).toBe('started');
  expect(fetched).toBe(2);
});

test('a song without a preview is reported as missing', async () => {
  const { player, played } = setup(async () => null);
  expect(await player.start(1)).toBe('missing');
  expect(played).toEqual([]);
});

test('a failed request can be tried again', async () => {
  let online = false;
  const { player, statuses } = setup(async (id) => {
    if (!online) throw new Error('offline');
    return link(id);
  });
  expect(await player.start(1)).toBe('failed');
  expect(statuses.at(-1)).toBe('failed');
  online = true;
  expect(await player.replay()).toBe('started');
});

test('when the browser blocks the sound, a tap on Play starts it', async () => {
  const { player, statuses, refuse } = setup();
  refuse.error = Object.assign(new Error('tap first'), { name: 'NotAllowedError' });
  expect(await player.start(1)).toBe('blocked');
  expect(statuses.at(-1)).toBe('blocked');
  refuse.error = null;
  expect(await player.replay()).toBe('started');
});

test('a slow answer for an earlier song does not play over the new one', async () => {
  const waiting = new Map<number, (link: string) => void>();
  const { player, played } = setup((id) => new Promise((resolve) => waiting.set(id, resolve)));
  const first = player.start(1);
  const second = player.start(2);
  waiting.get(2)!(link(2));
  expect(await second).toBe('started');
  waiting.get(1)!(link(1));
  expect(await first).toBe('replaced');
  expect(played).toEqual([link(2)]);
});

test('the end of the song is reported, but the end of the silence before it is not', async () => {
  const { player, audio, statuses } = setup();
  const starting = player.start(1);
  audio.onended!.call({} as GlobalEventHandlers, {} as Event);
  expect(statuses).toEqual(['loading']);
  await starting;
  audio.onended!.call({} as GlobalEventHandlers, {} as Event);
  expect(statuses.at(-1)).toBe('stopped');
});

test('a paused song can be played again from the beginning', async () => {
  const { player, audio, statuses, played } = setup();
  await player.start(1);
  audio.currentTime = 12;
  player.pause();
  expect(statuses.at(-1)).toBe('stopped');
  expect(await player.replay()).toBe('started');
  expect(audio.currentTime).toBe(0);
  expect(played).toEqual([link(1), link(1)]);
});

test('unlocking the sound in a tap plays no song and changes no status', () => {
  const { player, played, statuses } = setup();
  player.unlock();
  expect(played).toEqual([]);
  expect(statuses).toEqual([]);
});

test('a song that hangs while it loads can be tried again', async () => {
  vi.useFakeTimers();
  const { player, audio, statuses } = setup();
  const play = audio.play;
  audio.play = () => (audio.src.startsWith('data:') ? Promise.resolve() : new Promise(() => {}));
  const starting = player.start(1);
  await vi.advanceTimersByTimeAsync(LOAD_TIMEOUT_MS);
  expect(await starting).toBe('failed');
  expect(statuses.at(-1)).toBe('failed');
  audio.play = play;
  expect(await player.replay()).toBe('started');
});

test('the request for a link has a time limit', async () => {
  let signal: AbortSignal | null | undefined;
  vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
    signal = init?.signal;
    return new Response(JSON.stringify({ preview: link(1) }));
  });
  expect(await fetchPreview(1)).toBe(link(1));
  expect(signal).toBeInstanceOf(AbortSignal);
});
