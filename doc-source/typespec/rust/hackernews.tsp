import "@typespec/http";

using Http;

namespace Rust;

@tag("hackernews")
@route("/hackernews/likes")
namespace HackerNews {
  @summary("List the Hacker News item ids I liked")
  @get
  op listLikes(@header authorization: string): {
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
  @post
  @route("/{hn_id}")
  op addLike(@header authorization: string, @path hn_id: int64): {
    @statusCode statusCode: 200;
  } | {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  };

  @summary("Unlike a Hacker News item")
  @delete
  @route("/{hn_id}")
  op removeLike(@header authorization: string, @path hn_id: int64): {
    @statusCode statusCode: 200;
  } | {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  };
}
