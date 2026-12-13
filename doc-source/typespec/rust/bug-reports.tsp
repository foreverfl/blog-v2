import "@typespec/http";

using Http;

namespace Rust;

@tag("bug-reports")
@route("/bug-reports")
namespace BugReports {
  @summary("Submit a bug report")
  @post
  op create(
    @body body: {
      turnstileToken: string;
      title: string;
      content: string;
    },
  ): {
    @statusCode statusCode: 202;
  } | {
    @statusCode statusCode: 403;
    @body body: {
      error: string;
    };
  };
}
