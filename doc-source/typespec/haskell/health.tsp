import "@typespec/http";

using Http;

namespace Haskell;

@tag("health")
@route("/health")
namespace Health {
  @summary("Check that the server is up")
  @get
  op check(): {
    @statusCode statusCode: 200;
    @body body: "ok";
  };
}
