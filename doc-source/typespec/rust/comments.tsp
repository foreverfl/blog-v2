import "@typespec/http";

using Http;

namespace Rust;

@tag("comments")
@route("/comments/{classification}/{category}/{slug}")
namespace Comments {
  model Comment {
    id: string;
    email: string;
    username: string;
    photo: string | null;
    content: string;
    created_at: utcDateTime;
    reply: string | null;
    replied_at: utcDateTime | null;
  }

  @summary("List the comments of a post, oldest first")
  @get
  op list(
    @path classification: string,
    @path category: string,
    @path slug: string,
  ): {
    @statusCode statusCode: 200;
    @body body: Comment[];
  } | {
    @statusCode statusCode: 404;
    @body body: {
      error: string;
    };
  };

  @summary("Post a comment")
  @post
  op create(
    @header authorization: string,
    @path classification: string,
    @path category: string,
    @path slug: string,
    @body body: {
      content: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: Comment;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Edit my comment")
  @patch
  @route("/{comment_id}")
  op update(
    @header authorization: string,
    @path classification: string,
    @path category: string,
    @path slug: string,
    @path comment_id: string,
    @body body: {
      content: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: Comment;
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Delete my comment")
  @delete
  @route("/{comment_id}")
  op remove(
    @header authorization: string,
    @path classification: string,
    @path category: string,
    @path slug: string,
    @path comment_id: string,
  ): {
    @statusCode statusCode: 204;
  } | {
    @statusCode statusCode: 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Set the admin reply to a comment")
  @patch
  @route("/{comment_id}/admin")
  op updateReply(
    @header authorization: string,
    @path classification: string,
    @path category: string,
    @path slug: string,
    @path comment_id: string,
    @body body: {
      reply: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: Comment;
  } | {
    @statusCode statusCode: 400 | 401 | 403 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Delete the admin reply to a comment")
  @delete
  @route("/{comment_id}/admin")
  op deleteReply(
    @header authorization: string,
    @path classification: string,
    @path category: string,
    @path slug: string,
    @path comment_id: string,
  ): {
    @statusCode statusCode: 204;
  } | {
    @statusCode statusCode: 401 | 403 | 404;
    @body body: {
      error: string;
    };
  };
}
