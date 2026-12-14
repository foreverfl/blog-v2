import "@typespec/http";

using Http;

namespace Rust;

@tag("likes")
@route("/likes/{classification}/{category}/{slug}")
namespace Likes {
  @summary("Get the like count of a post")
  @get
  op status(
    @path classification: string,
    @path category: string,
    @path slug: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      like_count: int64;
      liked: boolean;
    };
  } | {
    @statusCode statusCode: 404;
    @body body: {
      error: string;
    };
  };

  @summary("Like a post")
  @useAuth(BearerAuth)
  @post
  op add(
    @path classification: string,
    @path category: string,
    @path slug: string,
  ): {
    @statusCode statusCode: 204;
  } | {
    @statusCode statusCode: 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Unlike a post")
  @useAuth(BearerAuth)
  @delete
  op remove(
    @path classification: string,
    @path category: string,
    @path slug: string,
  ): {
    @statusCode statusCode: 204;
  } | {
    @statusCode statusCode: 401 | 404;
    @body body: {
      error: string;
    };
  };
}
