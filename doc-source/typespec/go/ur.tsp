import "@typespec/http";

using Http;

namespace Go;

@tag("ur")
@route("/ur")
namespace Ur {
  model Room {
    id: string;
    roomNmMain: string;
    roomNmSub: string;
    name: string;
    rent: string;
    rent_normal: string;
    commonfee: string;
    type: string;
    floorspace: string;
    floor: string;
    roomLinkPc: string;
  }

  model Danchi {
    danchiNm: string;
    place: string;
    traffic: string;
    floorAll: string;
    allCount: string;
    shisya: string;
    danchi: string;
    shikibetu: string;
    roomCount: string;
    room: Room[];
  }

  @summary("List vacant UR rooms in Tokyo and Kanagawa that pass the filter")
  @get
  @route("/listings")
  op listings(
    @header authorization: string,
    @query max_rent?: int32,
    @query min_area?: float64,
    @query min_floor?: int32,
    @query max_walk?: int32,
    @query types?: string,
  ): {
    @statusCode statusCode: 200;
    @body body: Danchi[];
  } | {
    @statusCode statusCode: 400 | 401 | 502;
    @body body: {
      error: string;
    };
  };
}
