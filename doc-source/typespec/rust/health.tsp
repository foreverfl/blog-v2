import "@typespec/http";

using Http;

namespace Rust;

@tag("health")
@route("/health")
namespace Health {
  @summary("Check that the server is up")
  @get
  op check(): {
    @statusCode statusCode: 200;
    @header contentType: "text/plain";
    @body body: "ok";
  };
}
