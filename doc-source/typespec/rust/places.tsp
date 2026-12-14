import "@typespec/http";

using Http;

namespace Rust;

@tag("places")
@route("/places")
namespace Places {
  model PlaceVisit {
    place_id: string;
    applied_count: int16;
    last_applied_on: plainDate | null;
    visited_on: plainDate | null;
    visited_with: string | null;
    review: string | null;
  }

  @summary("List every place on the map")
  @get
  op list(@query category?: string, @query subcategory?: string): {
    @statusCode statusCode: 200;
    @body body: {
      id: string;
      name: string;
      category: "ur" | "brewery" | "food" | "cafe" | "stay" | "sight" | "other";
      subcategory: string | null;
      address: string | null;
      lat: float64;
      lng: float64;
      visitable: boolean | null;
      visited_on: plainDate | null;
      note: string | null;
      url: string | null;
      image_url: string | null;
      kind: "direct" | "yearround" | "seasonal" | null;
      seasons: string[] | null;
      prefecture: string | null;
      city: string | null;
      room_types: string | null;
      min_party: int16 | null;
      detail_url: string | null;
      market_price_yen: int32 | null;
      closed: boolean | null;
    }[];
  };

  @summary("List my visit records")
  @useAuth(BearerAuth)
  @get
  @route("/mine")
  op listMine(): {
    @statusCode statusCode: 200;
    @body body: PlaceVisit[];
  } | {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  };

  @summary("Save my visit record for a place")
  @useAuth(BearerAuth)
  @put
  @route("/{id}/mine")
  op saveMine(
    @path id: string,
    @body body: {
      applied_count: int16;
      last_applied_on?: plainDate | null;
      visited_on?: plainDate | null;
      visited_with?: string | null;
      review?: string | null;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: PlaceVisit;
  } | {
    @statusCode statusCode: 401 | 404;
    @body body: {
      error: string;
    };
  };
}
