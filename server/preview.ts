import type { Plugin, PreviewServer, ViteDevServer } from 'vite';

const DEEZER_TRACK_URL = 'https://api.deezer.com/track/';
const PATH = /^\/api\/preview\/([^/?]+)$/;
/** Deezer's error code for a track that does not exist. */
const NO_DATA = 800;
const TIMEOUT_MS = 8000;

export type Fetch = (url: string, init?: { signal?: AbortSignal }) => Promise<Pick<Response, 'ok' | 'json'>>;

export interface Reply {
  readonly status: number;
  readonly body: { readonly preview: string | null } | { readonly error: string };
}

interface DeezerTrack {
  readonly preview?: string;
  readonly error?: { readonly code?: number };
}

/**
 * Returns the track's preview link, or null when Deezer has no preview for it.
 * Throws when Deezer could not answer, so that a busy or unreachable Deezer is
 * not mistaken for a song without a preview.
 */
export async function lookUpPreview(trackId: string, fetchTrack: Fetch): Promise<string | null> {
  const response = await fetchTrack(DEEZER_TRACK_URL + trackId, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error('Deezer did not answer.');
  // Deezer answers HTTP 200 also for errors, so the body has to be checked.
  const track = (await response.json()) as DeezerTrack;
  if (track.error) {
    if (track.error.code === NO_DATA) return null;
    throw new Error('Deezer refused the request.');
  }
  return track.preview || null;
}

/** Answers `/api/preview/{trackId}`. Returns null for any other path. */
export async function answer(url: string, fetchTrack: Fetch): Promise<Reply | null> {
  const trackId = PATH.exec(url)?.[1];
  if (trackId === undefined) return null;
  if (!/^\d+$/.test(trackId)) return { status: 400, body: { error: 'The track id must be a number.' } };
  try {
    return { status: 200, body: { preview: await lookUpPreview(trackId, fetchTrack) } };
  } catch {
    return { status: 502, body: { error: 'Could not reach Deezer.' } };
  }
}

/** Adds the preview endpoint to the local Vite server. */
export function previewEndpoint(): Plugin {
  const install = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use(async (req, res, next) => {
      const reply = await answer(req.originalUrl ?? '', fetch);
      if (!reply) return next();
      res.statusCode = reply.status;
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      res.end(JSON.stringify(reply.body));
    });
  };
  return { name: 'preview-endpoint', configureServer: install, configurePreviewServer: install };
}
