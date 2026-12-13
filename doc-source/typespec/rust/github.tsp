import "@typespec/http";

using Http;

namespace Rust;

@tag("github")
@route("/github")
namespace Github {
  model Repo {
    rank: int16;
    full_name: string;
    url: string;
    description: string | null;
    description_ko: string | null;
    description_ja: string | null;
    stars: int32;
    language: string | null;
    topics: string[];
    repo_created_at: utcDateTime;
    stars_today: int32 | null;
    kind: string | null;
    languages: string[];
    prev_rank: int16 | null;
  }

  @summary("List a day's overall ranking of repos")
  @get
  @route("/overall")
  op listOverall(
    @query date?: plainDate,
    @query limit?: int64,
    @query offset?: int64,
    @query lang?: string,
    @query kind?: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      date: plainDate;
      repos: Repo[];
    };
  } | {
    @statusCode statusCode: 400 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("List a day's trending repos")
  @get
  @route("/trending")
  op listTrending(
    @query since?: "daily" | "monthly",
    @query date?: plainDate,
    @query limit?: int64,
    @query offset?: int64,
    @query lang?: string,
    @query kind?: string,
  ): {
    @statusCode statusCode: 200;
    @body body: {
      date: plainDate;
      repos: Repo[];
    };
  } | {
    @statusCode statusCode: 400 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Count the latest overall repos per language")
  @get
  @route("/languages")
  op listLanguages(): {
    @statusCode statusCode: 200;
    @body body: {
      date: plainDate;
      languages: {
        name: string;
        count: int64;
      }[];
    };
  } | {
    @statusCode statusCode: 404;
    @body body: {
      error: string;
    };
  };

  @summary("List every kind with its repo count")
  @get
  @route("/kinds")
  op listKinds(): {
    @statusCode statusCode: 200;
    @body body: {
      kinds: {
        name: string;
        description: string;
        count: int64;
      }[];
    };
  };

  @summary("Save a kind and its description")
  @put
  @route("/kinds/{name}")
  op saveKind(
    @path name: string,
    @header authorization: string,
    @body body: {
      description: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      name: string;
      description: string;
    };
  } | {
    @statusCode statusCode: 400 | 401;
    @body body: {
      error: string;
    };
  };

  @summary("Set a repo's kind by hand")
  @put
  @route("/repos/{owner}/{repo}/kind")
  op saveRepoKind(
    @path owner: string,
    @path repo: string,
    @header authorization: string,
    @body body: {
      kind: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: {
      full_name: string;
      kind: string;
      is_manual: boolean;
    };
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };
}
