import "@typespec/http";

using Http;

namespace Rust;

@tag("posts")
@route("/posts")
namespace Posts {
  model ContentInput {
    lang: string;
    content_type: string;
    title?: string | null;
    excerpt?: string | null;
    body_markdown?: string | null;
    body_json?: unknown | null;
    body_text?: string | null;
    metadata?: unknown | null;
  }

  // Dates are chrono NaiveDateTime: "2025-01-02T03:04:05", no timezone.
  model Post {
    id: string;
    classification: string;
    category: string;
    slug: string;
    image: string | null;
    created_at: string;
    updated_at: string;
    indexed: boolean;
    contents: {
      id: string;
      lang: string;
      content_type: string;
      title: string | null;
      excerpt: string | null;
      body_markdown: string | null;
      body_json: unknown | null;
      body_text: string | null;
      metadata: unknown | null;
      created_at: string;
      updated_at: string;
    }[];
    assets: {
      id: string;
      asset_id: string;
      lang: string | null;
      role: string;
      sort_order: int32;
      asset: {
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
        kind: string;
        status: string;
        url: string;
        created_at: string;
        updated_at: string;
      };
    }[];
  }

  model PostPage {
    posts: {
      id: string;
      classification: string;
      category: string;
      slug: string;
      image: string | null;
      created_at: string;
      title: string | null;
    }[];
    total: int64;
    page: int64;
    per_page: int64;
  }

  @summary("Create a post with its contents")
  @post
  op create(
    @header authorization: string,
    @body body: {
      classification: string;
      category: string;
      slug: string;
      image?: string | null;
      contents?: ContentInput[];
    },
  ): {
    @statusCode statusCode: 201;
    @body body: Post;
  } | {
    @statusCode statusCode: 400 | 401;
    @body body: {
      error: string;
    };
  };

  @summary("List the newest posts, trends excluded")
  @get
  @route("/recent")
  op listRecent(
    @query lang?: string,
    @query page?: int64,
    @query per_page?: int64,
  ): {
    @statusCode statusCode: 200;
    @body body: PostPage;
  };

  @summary("List the posts not yet indexed for search")
  @get
  @route("/unindexed")
  op listUnindexed(@query page?: int64, @query per_page?: int64): {
    @statusCode statusCode: 200;
    @body body: PostPage;
  };

  @summary("Mark posts as indexed for search")
  @put
  @route("/mark-indexed")
  op markIndexed(
    @header authorization: string,
    @body body: {
      ids: string[];
    },
  ): {
    @statusCode statusCode: 200;
    @body body: Post[];
  } | {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  };

  @summary("List the posts of a classification")
  @get
  @route("/{classification}")
  op listByClassification(
    @path classification: string,
    @query lang?: string,
    @query page?: int64,
    @query per_page?: int64,
  ): {
    @statusCode statusCode: 200;
    @body body: PostPage;
  };

  @summary("List the posts of a category")
  @get
  @route("/{classification}/{category}")
  op listByCategory(
    @path classification: string,
    @path category: string,
    @query lang?: string,
    @query page?: int64,
    @query per_page?: int64,
  ): {
    @statusCode statusCode: 200;
    @body body: PostPage;
  };

  @summary("Get one post with its contents and assets")
  @get
  @route("/{classification}/{category}/{slug}")
  op get(
    @path classification: string,
    @path category: string,
    @path slug: string,
    @query lang?: string,
  ): {
    @statusCode statusCode: 200;
    @body body: Post;
  } | {
    @statusCode statusCode: 404;
    @body body: {
      error: string;
    };
  };

  @summary("Update a post and its contents")
  @put
  @route("/{classification}/{category}/{slug}")
  op update(
    @header authorization: string,
    @path classification: string,
    @path category: string,
    @path slug: string,
    @body body: {
      classification?: string | null;
      category?: string | null;
      slug?: string | null;
      image?: string | null;
      contents?: ContentInput[];
    },
  ): {
    @statusCode statusCode: 200;
    @body body: Post;
  } | {
    @statusCode statusCode: 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Delete a post")
  @delete
  @route("/{classification}/{category}/{slug}")
  op remove(
    @header authorization: string,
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
