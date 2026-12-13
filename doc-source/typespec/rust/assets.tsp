import "@typespec/http";

using Http;

namespace Rust;

@tag("assets")
@route("/assets")
namespace Assets {
  // Dates are chrono NaiveDateTime: "2025-01-02T03:04:05", no timezone.
  model Asset {
    id: string;
    bucket: string;
    object_key: string;
    file_name: string;
    mime_type: string;
    size_bytes: int64;
    sha256: string | null;
    width: int32 | null;
    height: int32 | null;
    duration_ms: int32 | null;
    kind: "image" | "video" | "audio" | "document";
    status: string;
    url: string;
    created_at: string;
    updated_at: string;
  }

  @summary("List assets page by page, optionally in one bucket")
  @get
  op list(
    @header authorization: string,
    @query bucket?: string,
    @query page?: int64,
    @query per_page?: int64,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      items: Asset[];
      total: int64;
      page: int64;
      per_page: int64;
    };
  } | {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  };

  @summary("Upload files to a bucket, reusing an asset with the same SHA-256")
  @post
  op upload(
    @header authorization: string,
    @header contentType: "multipart/form-data",
    @query bucket?: string,
    @multipartBody body: {
      file: HttpPart<File>[];
    },
  ): {
    @statusCode statusCode: 201;
    @body body: Asset[];
  } | {
    @statusCode statusCode: 400 | 401;
    @body body: {
      error: string;
    };
  };

  @summary("List the buckets this environment can use")
  @get
  @route("/buckets")
  op listBuckets(@header authorization: string): {
    @statusCode statusCode: 200;
    @body body: {
      buckets: string[];
      default: string;
    };
  } | {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  };

  @summary("Make the asset rows match the objects in a bucket")
  @post
  @route("/sync")
  op sync(@header authorization: string, @query bucket?: string): {
    @statusCode statusCode: 200;
    @body body: {
      bucket: string;
      inserted: int64;
      deleted: int64;
    };
  } | {
    @statusCode statusCode: 400 | 401;
    @body body: {
      error: string;
    };
  };

  @summary("Get one asset")
  @get
  @route("/{id}")
  op get(@header authorization: string, @path id: string): {
    @statusCode statusCode: 200;
    @body body: Asset;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Rename an asset or change its status")
  @patch
  @route("/{id}")
  op update(
    @header authorization: string,
    @path id: string,
    @body body: {
      file_name?: string;
      status?: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: Asset;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Delete an asset and its stored object")
  @delete
  @route("/{id}")
  op remove(@header authorization: string, @path id: string): {
    @statusCode statusCode: 204;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };
}
