import { rustApi } from "@/lib/api/client";
import type { paths } from "@/lib/api/schema/rust";

export interface ClipResponse {
  id: number;
  r2_key: string | null;
  series_slug: string;
  series_title: string | null;
  episode: string;
  start_sec: number;
  duration_sec: number;
  jellyfin_item: string | null;
  is_opening: boolean;
  liked: boolean;
  liked_at: string | null;
  view_count: number;
  last_viewed_at: string | null;
  created_at: string;
  url: string | null;
  thumbnail_url: string | null;
}

/**
 * List feed clips (server returns them in random order).
 *
 * @param viewed - false = only unviewed, true = only viewed, omit = all
 * @param limit - max rows, server caps at 1000
 * @returns clips; url is null when the media was cleaned up; throws on a non-2xx
 */
export async function listClips(
  viewed?: boolean,
  limit = 100,
): Promise<ClipResponse[]> {
  const { data, response } = await rustApi.GET("/anime/clips", {
    params: { query: { viewed, limit } },
  });
  if (!data) {
    throw new Error(`GET /anime/clips: ${response.status}`);
  }
  return data;
}

/**
 * List liked clips, newest like first.
 *
 * @param limit - page size
 * @param offset - rows to skip
 * @returns one page of liked clips; throws on a non-2xx
 */
export async function listLikedClips(
  limit: number,
  offset: number,
): Promise<ClipResponse[]> {
  const { data, response } = await rustApi.GET("/anime/clips", {
    params: { query: { liked: true, limit, offset } },
  });
  if (!data) {
    throw new Error(`GET /anime/clips?liked=true: ${response.status}`);
  }
  return data;
}

/**
 * Count one viewing of a clip.
 *
 * @param id - clip id
 * @returns the updated clip (view_count bumped, last_viewed_at set); throws on a non-2xx
 */
export async function recordView(id: number): Promise<ClipResponse> {
  const { data, response } = await rustApi.POST("/anime/clips/{id}/view", {
    params: { path: { id } },
  });
  if (!data) {
    throw new Error(`POST /anime/clips/${id}/view: ${response.status}`);
  }
  return data;
}

/**
 * Like a clip (server also moves its R2 object feed/ -> liked/).
 *
 * @param id - clip id
 * @returns the updated clip (liked true, url under liked/); throws on a non-2xx
 */
export async function likeClip(id: number): Promise<ClipResponse> {
  const { data, response } = await rustApi.POST("/anime/clips/{id}/like", {
    params: { path: { id } },
  });
  if (!data) {
    throw new Error(`POST /anime/clips/${id}/like: ${response.status}`);
  }
  return data;
}

/**
 * Undo a like (moves the R2 object back to feed/).
 *
 * @param id - clip id
 * @returns the updated clip (liked false, url under feed/); throws on a non-2xx
 */
export async function unlikeClip(id: number): Promise<ClipResponse> {
  const { data, response } = await rustApi.DELETE("/anime/clips/{id}/like", {
    params: { path: { id } },
  });
  if (!data) {
    throw new Error(`DELETE /anime/clips/${id}/like: ${response.status}`);
  }
  return data;
}

type PlaybackEvent =
  paths["/anime/clips/{id}/playback-event"]["post"]["requestBody"]["content"]["application/json"];

// The player sends null for what it could not read; the server reads every field as Option.
type PlaybackEventWithNulls = {
  [field in keyof PlaybackEvent]: PlaybackEvent[field] | null;
};

/**
 * Report one playback problem. Fire-and-forget: keepalive keeps the request
 * alive while the page is being hidden, and sendBeacon is not an option here
 * because it cannot carry the Authorization header.
 *
 * @param id - clip the problem happened on
 * @param event - { event: "stall", buffer_left_sec: 0.4, ... }
 */
export async function reportPlaybackEvent(
  id: number,
  event: PlaybackEventWithNulls,
): Promise<void> {
  try {
    await rustApi.POST("/anime/clips/{id}/playback-event", {
      params: { path: { id } },
      body: event as PlaybackEvent,
      keepalive: true,
    });
  } catch {
    // the clip is already misbehaving — a failed report must not add to it
  }
}
