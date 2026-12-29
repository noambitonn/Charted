/**
 * - `loading`: the link is being fetched.
 * - `blocked`: the browser wants a tap before it plays sound.
 * - `failed`: the song could not be loaded, for example without internet.
 */
export type SoundStatus = 'loading' | 'playing' | 'stopped' | 'blocked' | 'failed';

/** `missing`: Deezer has no preview for the song. `replaced`: another song was started meanwhile. */
export type StartResult = 'started' | 'blocked' | 'failed' | 'missing' | 'replaced';

export type AudioElement = Pick<HTMLAudioElement, 'src' | 'currentTime' | 'play' | 'pause' | 'onended'>;

export type FetchPreview = (trackId: number) => Promise<string | null>;

/** Deezer links stop working after about 15 minutes. */
const LINK_LIFETIME_MS = 10 * 60 * 1000;

/** A weak connection can hang without an error. After this long the player can try again. */
export const LOAD_TIMEOUT_MS = 10 * 1000;

/** A moment of silence. */
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';

export async function fetchPreview(trackId: number): Promise<string | null> {
  const response = await fetch(`/api/preview/${trackId}`, { signal: AbortSignal.timeout(LOAD_TIMEOUT_MS) });
  if (!response.ok) throw new Error('The preview endpoint did not answer.');
  return ((await response.json()) as { preview: string | null }).preview;
}

export class Player {
  private trackId: number | null = null;
  private loadedAt: number | null = null;
  /** Goes up with every start, so a slow answer for an earlier song is ignored. */
  private turn = 0;

  constructor(
    private readonly audio: AudioElement,
    private readonly getPreview: FetchPreview,
    private readonly onStatus: (status: SoundStatus) => void,
    private readonly now: () => number = Date.now,
  ) {
    audio.onended = () => {
      if (this.loadedAt !== null) this.onStatus('stopped');
    };
  }

  /**
   * Phones allow sound only from a tap. Playing silence during the tap lets
   * this element play a song a few seconds later.
   */
  unlock(): void {
    this.audio.pause();
    this.audio.src = SILENCE;
    this.audio.play().catch(() => {});
  }

  /** Fetches a song and plays it. Call it from a tap, or after `unlock` was called from one. */
  async start(trackId: number): Promise<StartResult> {
    const turn = ++this.turn;
    this.trackId = trackId;
    this.loadedAt = null;
    this.onStatus('loading');

    this.unlock();

    let link: string | null;
    try {
      link = await this.getPreview(trackId);
    } catch {
      if (turn !== this.turn) return 'replaced';
      this.onStatus('failed');
      return 'failed';
    }
    if (turn !== this.turn) return 'replaced';
    if (link === null) return 'missing';

    this.audio.src = link;
    this.loadedAt = this.now();
    return this.play(turn);
  }

  /** Plays the current song from the beginning. */
  async replay(): Promise<StartResult> {
    if (this.trackId === null) return 'failed';
    if (this.loadedAt === null || this.now() - this.loadedAt > LINK_LIFETIME_MS) return this.start(this.trackId);
    this.audio.currentTime = 0;
    return this.play(this.turn);
  }

  /** Stops the sound. The same song can be played again from the beginning. */
  pause(): void {
    this.audio.pause();
    this.onStatus('stopped');
  }

  /** Ends the song. */
  stop(): void {
    this.turn++;
    this.trackId = null;
    this.loadedAt = null;
    this.audio.pause();
    this.onStatus('stopped');
  }

  private async play(turn: number): Promise<StartResult> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tooLong = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('The song took too long to load.')), LOAD_TIMEOUT_MS);
    });
    try {
      await Promise.race([this.audio.play(), tooLong]);
    } catch (error) {
      if (turn !== this.turn) return 'replaced';
      if (error instanceof Error && error.name === 'NotAllowedError') {
        this.onStatus('blocked');
        return 'blocked';
      }
      this.audio.pause();
      this.loadedAt = null;
      this.onStatus('failed');
      return 'failed';
    } finally {
      clearTimeout(timer);
    }
    if (turn !== this.turn) return 'replaced';
    this.onStatus('playing');
    return 'started';
  }
}
