import "@typespec/http";

using Http;

namespace Rust;

@tag("anime")
@route("/anime/clips")
namespace Anime {
  model Clip {
    id: int64;
    r2_key: string | null;
    series_slug: string;
    series_title: string | null;
    episode: string;
    start_sec: float32;
    duration_sec: float32;
    jellyfin_item: string | null;
    is_opening: boolean;
    liked: boolean;
    liked_at: utcDateTime | null;
    view_count: int32;
    last_viewed_at: utcDateTime | null;
    created_at: utcDateTime;
    url: string | null;
    thumbnail_url: string | null;
  }

  @summary("List clips: random unviewed feed, or liked clips newest first")
  @get
  op list(
    @header authorization: string,
    @query viewed?: boolean,
    @query liked?: boolean,
    @query limit?: int64,
    @query offset?: int64,
  ): {
    @statusCode statusCode: 200;
    @body body: Clip[];
  } | {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  };

  @summary("Upload a clip video and store its row")
  @post
  op upload(
    @header authorization: string,
    @header contentType: "multipart/form-data",
    @multipartBody body: {
      file: HttpPart<File>;
      series_slug: HttpPart<string>;
      episode: HttpPart<string>;
      start_sec: HttpPart<float32>;
      duration_sec: HttpPart<float32>;
      jellyfin_item?: HttpPart<string>;
      series_title?: HttpPart<string>;
      is_opening?: HttpPart<"true" | "false">;
    },
  ): {
    @statusCode statusCode: 201;
    @body body: Clip;
  } | {
    @statusCode statusCode: 400 | 401;
    @body body: {
      error: string;
    };
  };

  @summary("Fill a clip's Jellyfin item or series title")
  @patch
  @route("/{id}")
  op update(
    @header authorization: string,
    @path id: int64,
    @body body: {
      jellyfin_item?: string;
      series_title?: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: Clip;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Delete an unliked clip and its video")
  @delete
  @route("/{id}")
  op remove(@header authorization: string, @path id: int64): {
    @statusCode statusCode: 204;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Count one view of a clip")
  @post
  @route("/{id}/view")
  op view(@header authorization: string, @path id: int64): {
    @statusCode statusCode: 200;
    @body body: Clip;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Upload a clip's webp thumbnail")
  @post
  @route("/{id}/thumbnail")
  op uploadThumbnail(
    @header authorization: string,
    @header contentType: "multipart/form-data",
    @path id: int64,
    @multipartBody body: {
      file: HttpPart<File>;
    },
  ): {
    @statusCode statusCode: 204;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Log what the player saw when playback went wrong")
  @post
  @route("/{id}/playback-event")
  op logPlaybackEvent(
    @header authorization: string,
    @path id: int64,
    @body body: {
      event: "stall" | "recovered" | "error" | "muted";
      buffer_left_sec?: float64;
      downlink?: float64;
      effective_type?: string;
      stall_ms?: int64;
      error_code?: int32;
      url_age_sec?: int64;
      muted?: boolean;
      volume?: float64;
      session_id?: string;
    },
  ): {
    @statusCode statusCode: 204;
  } | {
    @statusCode statusCode: 400 | 401;
    @body body: {
      error: string;
    };
  } | {
    // axum's Json extractor answers a body without event in plain text.
    @statusCode statusCode: 422;
    @body body: string;
  };

  @summary("Like a clip so it is kept")
  @post
  @route("/{id}/like")
  op like(@header authorization: string, @path id: int64): {
    @statusCode statusCode: 200;
    @body body: Clip;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Unlike a clip")
  @delete
  @route("/{id}/like")
  op unlike(@header authorization: string, @path id: int64): {
    @statusCode statusCode: 200;
    @body body: Clip;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };
}
