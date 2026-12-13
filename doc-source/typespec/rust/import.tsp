import "@typespec/http";

using Http;

namespace Rust;

@tag("import")
@route("/import")
namespace Import {
  @summary("Start importing Hacker News items from a date to today")
  @post
  @route("/json")
  op json(
    @header authorization: string,
    @query from: string,
  ): {
    @statusCode statusCode: 202;
    @body body: {
      job_id: string;
      status: "processing";
    };
  } | {
    @statusCode statusCode: 400 | 401;
    @body body: {
      error: string;
    };
  };

  @summary("Get the status of an import job")
  @get
  @route("/jobs/{id}")
  op job(@path id: string, @header authorization: string): {
    @statusCode statusCode: 200;
    @body body: {
      status: "processing" | "completed";
      from: string;
      imported?: int64;
      skipped?: int64;
      error_count?: int64;
      errors?: string[];
    };
  } | {
    @statusCode statusCode: 401 | 404;
    @body body: {
      error: string;
    };
  };
}
