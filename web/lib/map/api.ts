import { rustApi } from "@/lib/api/client";
import type { Place, PlaceVisit, PlaceVisitBody } from "@/lib/map/places";

/**
 * Every place on the map, ITS details included. Public.
 *
 * @returns places ordered by name; throws on a non-2xx
 */
export async function listPlaces(): Promise<Place[]> {
  const { data, response } = await rustApi.GET("/places");
  if (!data) {
    throw new Error(`GET /places: ${response.status}`);
  }
  return data;
}

/**
 * My visit records. Needs a login; the client refreshes the token first if expired.
 *
 * @returns one row per place I saved, [] when none; throws on a non-2xx
 */
export async function listMyVisits(): Promise<PlaceVisit[]> {
  const { data, response } = await rustApi.GET("/places/mine");
  if (!data) {
    throw new Error(`GET /places/mine: ${response.status}`);
  }
  return data;
}

/**
 * Save my record for one place. Needs a login.
 *
 * @param placeId - the place's uuid
 * @param body - the five record fields; applied_count is required
 * @returns the saved row; throws on a non-2xx
 */
export async function saveMyVisit(
  placeId: string,
  body: PlaceVisitBody,
): Promise<PlaceVisit> {
  const { data, response } = await rustApi.PUT("/places/{id}/mine", {
    params: { path: { id: placeId } },
    body,
  });
  if (!data) {
    throw new Error(`PUT /places/${placeId}/mine: ${response.status}`);
  }
  return data;
}
