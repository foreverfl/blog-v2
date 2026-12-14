import "@typespec/http";

using Http;

namespace Rust;

@tag("hackernews")
@route("/hackernews/likes")
namespace HackerNews {
  @summary("List the Hacker News item ids I liked")
  @useAuth(BearerAuth)
  @get
  op listLikes(): {
    @statusCode statusCode: 200;
    @body body: {
      ids: int64[];
    };
  } | {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  };

  @summary("Like a Hacker News item")
  @useAuth(BearerAuth)
  @post
  @route("/{hn_id}")
  op addLike(@path hn_id: int64): {
    @statusCode statusCode: 200;
  } | {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  };

  @summary("Unlike a Hacker News item")
  @useAuth(BearerAuth)
  @delete
  @route("/{hn_id}")
  op removeLike(@path hn_id: int64): {
    @statusCode statusCode: 200;
  } | {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  };
}
