import "@typespec/http";

using Http;

namespace Go;

@tag("hackernews")
@route("/hackernews")
namespace HackerNews {
  model Article {
    id: string;
    hnId: int64;
    title: {
      en: string;
      ko: string | null;
      ja: string | null;
    };
    type: string;
    url: string | null;
    score: int64 | null;
    by: string | null;
    time: int64 | null;
    content: string | null;
    summary: {
      en: string | null;
      ko: string | null;
      ja: string | null;
    };
  }

  model StageProgress {
    done: int32;
    remaining: int32;
  }

  model PipelineStatus {
    date: string;
    total: int32;
    fetch: StageProgress;
    summarize: StageProgress;
    translate_ko: StageProgress;
    translate_ja: StageProgress;
  }

  model StatusEntry {
    phase: "idle" | "processing" | "flushing" | "done" | "error";
    total: int32;
    processed: int32;
    flushed: int32;
    flushedDetail?: Record<int32>;
    message?: string;
    updatedAt: string;
  }

  model Failure {
    ok: false;
    error: string;
  }

  model Enqueued {
    ok: true;
    type: "fetch" | "summarize";
    total: int32;
    message: string;
  }

  model TranslateEnqueued {
    ok: true;
    type: "translate";
    lang: "ko" | "ja";
    total: int32;
    message: string;
  }

  model DrawQueued {
    ok: true;
    message: string;
  }

  model InspectResult {
    from: string;
    to: string;
    total: int32;
    found: int32;
    missing: string[] | null;
    incomplete?: {
      date: string;
      missing_languages: string[];
    }[];
  }

  model Unauthorized {
    @statusCode statusCode: 401;
    @body body: {
      error: string;
    };
  }

  @summary("Get today's top 100 Hacker News articles, fetching them on the first call")
  @useAuth(BearerAuth)
  @get
  op listArticles(@query fresh?: boolean): {
    @statusCode statusCode: 200;
    @body body: Article[] | null;
  } | Unauthorized | {
    @statusCode statusCode: 500;
    @body body: {
      error: string;
    };
  };

  @summary("Get the top 100 Hacker News articles for a date, fetching them on the first call")
  @useAuth(BearerAuth)
  @get
  @route("/{date}")
  op listArticlesByDate(@path date: string, @query fresh?: boolean): {
    @statusCode statusCode: 200;
    @body body: Article[] | null;
  } | Unauthorized | {
    @statusCode statusCode: 500;
    @body body: {
      error: string;
    };
  };

  @summary("Count how far today's articles went through each pipeline stage")
  @useAuth(BearerAuth)
  @get
  @route("/status")
  op pipelineStatus(): {
    @statusCode statusCode: 200;
    @body body: PipelineStatus | Failure;
  } | Unauthorized;

  @summary("Count how far a date's articles went through each pipeline stage")
  @useAuth(BearerAuth)
  @get
  @route("/status/{date}")
  op pipelineStatusByDate(@path date: string): {
    @statusCode statusCode: 200;
    @body body: PipelineStatus | Failure;
  } | Unauthorized;

  @summary("Start scraping the linked pages of today's articles")
  @useAuth(BearerAuth)
  @post
  @route("/fetch")
  op fetch(@query fresh?: boolean): {
    @statusCode statusCode: 200;
    @body body: Enqueued | Failure;
  } | Unauthorized | {
    @statusCode statusCode: 409;
    @body body: Failure;
  };

  @summary("Start scraping the linked pages of a date's articles")
  @useAuth(BearerAuth)
  @post
  @route("/fetch/{date}")
  op fetchByDate(@path date: string, @query fresh?: boolean): {
    @statusCode statusCode: 200;
    @body body: Enqueued | Failure;
  } | Unauthorized | {
    @statusCode statusCode: 409;
    @body body: Failure;
  };

  @summary("Get the progress of today's fetch run")
  @useAuth(BearerAuth)
  @get
  @route("/fetch/status")
  op fetchStatus(): {
    @statusCode statusCode: 200;
    @body body: StatusEntry;
  } | Unauthorized;

  @summary("Get the progress of a date's fetch run")
  @useAuth(BearerAuth)
  @get
  @route("/fetch/status/{date}")
  op fetchStatusByDate(@path date: string): {
    @statusCode statusCode: 200;
    @body body: StatusEntry;
  } | Unauthorized;

  @summary("Start summarizing today's fetched articles in English")
  @useAuth(BearerAuth)
  @post
  @route("/summarize")
  op summarize(@query fresh?: boolean): {
    @statusCode statusCode: 200;
    @body body: Enqueued | Failure;
  } | Unauthorized | {
    @statusCode statusCode: 409;
    @body body: Failure;
  };

  @summary("Start summarizing a date's fetched articles in English")
  @useAuth(BearerAuth)
  @post
  @route("/summarize/{date}")
  op summarizeByDate(@path date: string, @query fresh?: boolean): {
    @statusCode statusCode: 200;
    @body body: Enqueued | Failure;
  } | Unauthorized | {
    @statusCode statusCode: 409;
    @body body: Failure;
  };

  @summary("Get the progress of today's summarize run")
  @useAuth(BearerAuth)
  @get
  @route("/summarize/status")
  op summarizeStatus(): {
    @statusCode statusCode: 200;
    @body body: StatusEntry;
  } | Unauthorized;

  @summary("Get the progress of a date's summarize run")
  @useAuth(BearerAuth)
  @get
  @route("/summarize/status/{date}")
  op summarizeStatusByDate(@path date: string): {
    @statusCode statusCode: 200;
    @body body: StatusEntry;
  } | Unauthorized;

  @summary("Start translating today's titles and summaries into ko or ja")
  @useAuth(BearerAuth)
  @post
  @route("/translate")
  op translate(@query lang: "ko" | "ja", @query fresh?: boolean): {
    @statusCode statusCode: 200;
    @body body: TranslateEnqueued | Failure;
  } | Unauthorized | {
    @statusCode statusCode: 409;
    @body body: Failure;
  };

  @summary("Start translating a date's titles and summaries into ko or ja")
  @useAuth(BearerAuth)
  @post
  @route("/translate/{date}")
  op translateByDate(
    @path date: string,
    @query lang: "ko" | "ja",
    @query fresh?: boolean,
  ): {
    @statusCode statusCode: 200;
    @body body: TranslateEnqueued | Failure;
  } | Unauthorized | {
    @statusCode statusCode: 409;
    @body body: Failure;
  };

  @summary("Get the progress of today's translate run for one language (default ko)")
  @useAuth(BearerAuth)
  @get
  @route("/translate/status")
  op translateStatus(@query lang?: "ko" | "ja"): {
    @statusCode statusCode: 200;
    @body body: StatusEntry;
  } | Unauthorized;

  @summary("Get the progress of a date's translate run for one language (default ko)")
  @useAuth(BearerAuth)
  @get
  @route("/translate/status/{date}")
  op translateStatusByDate(@path date: string, @query lang?: "ko" | "ja"): {
    @statusCode statusCode: 200;
    @body body: StatusEntry;
  } | Unauthorized;

  @summary("Queue drawing today's cover image from the article summaries")
  @useAuth(BearerAuth)
  @post
  @route("/draw")
  op draw(): {
    @statusCode statusCode: 200;
    @body body: DrawQueued | Failure;
  } | Unauthorized | {
    @statusCode statusCode: 409;
    @body body: Failure;
  };

  @summary("Queue drawing a date's cover image from the article summaries")
  @useAuth(BearerAuth)
  @post
  @route("/draw/{date}")
  op drawByDate(@path date: string): {
    @statusCode statusCode: 200;
    @body body: DrawQueued | Failure;
  } | Unauthorized | {
    @statusCode statusCode: 409;
    @body body: Failure;
  };

  @summary("Get the progress of today's cover image")
  @useAuth(BearerAuth)
  @get
  @route("/draw/status")
  op drawStatus(): {
    @statusCode statusCode: 200;
    @body body: StatusEntry;
  } | Unauthorized;

  @summary("Get the progress of a date's cover image")
  @useAuth(BearerAuth)
  @get
  @route("/draw/status/{date}")
  op drawStatusByDate(@path date: string): {
    @statusCode statusCode: 200;
    @body body: StatusEntry;
  } | Unauthorized;

  @summary("List the dates between from and to (YYMMDD) that have no article JSON in R2")
  @useAuth(BearerAuth)
  @get
  @route("/inspect/json")
  op inspectJson(@query from: string, @query to?: string): {
    @statusCode statusCode: 200;
    @body body: InspectResult;
  } | Unauthorized | {
    @statusCode statusCode: 400 | 500;
    @body body: {
      error: string;
    };
  };

  @summary("List the dates between from and to (YYMMDD) that have no cover image in R2")
  @useAuth(BearerAuth)
  @get
  @route("/inspect/webp")
  op inspectWebp(@query from: string, @query to?: string): {
    @statusCode statusCode: 200;
    @body body: InspectResult;
  } | Unauthorized | {
    @statusCode statusCode: 400 | 500;
    @body body: {
      error: string;
    };
  };

  @summary("List the dates between from and to (YYMMDD) with no post or a missing language in the Rust API")
  @useAuth(BearerAuth)
  @get
  @route("/inspect/db")
  op inspectDb(@query from: string, @query to?: string): {
    @statusCode statusCode: 200;
    @body body: InspectResult;
  } | Unauthorized | {
    @statusCode statusCode: 400 | 500;
    @body body: {
      error: string;
    };
  };
}
