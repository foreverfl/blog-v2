import "@typespec/http";

using Http;

namespace Rust;

@tag("recipe")
@route("/recipe")
namespace Recipe {
  model CodeLabel {
    code: string;
    name_ko: string;
    name_ja: string;
    name_en: string;
  }

  model Ingredient {
    @format("uuid") id: string;
    slug: string;
    name_ko: string;
    name_ja: string;
    name_en: string;
    category: string | null;
  }

  @summary("List cuisine classifications ordered by code")
  @get
  @route("/cuisines")
  op listCuisines(): {
    @statusCode statusCode: 200;
    @body body: CodeLabel[];
  };

  @summary("List sauce usage types ordered by code")
  @get
  @route("/sauce-usage-types")
  op listSauceUsageTypes(): {
    @statusCode statusCode: 200;
    @body body: CodeLabel[];
  };

  @summary("List cooking method types ordered by code")
  @get
  @route("/cooking-method-types")
  op listCookingMethodTypes(): {
    @statusCode statusCode: 200;
    @body body: CodeLabel[];
  };

  @summary("Create an ingredient")
  @useAuth(BearerAuth)
  @post
  @route("/ingredients")
  op createIngredient(
    @body body: {
      slug: string;
      name_ko: string;
      name_ja: string;
      name_en: string;
      category?: string;
    },
  ): {
    @statusCode statusCode: 201;
    @body body: Ingredient;
  } | {
    @statusCode statusCode: 400 | 401 | 409;
    @body body: {
      error: string;
    };
  };

  @summary("Get an ingredient")
  @get
  @route("/ingredients/{id}")
  op getIngredient(@path @format("uuid") id: string): {
    @statusCode statusCode: 200;
    @body body: Ingredient;
  } | {
    @statusCode statusCode: 404;
    @body body: {
      error: string;
    };
  } | {
    // axum's Path extractor answers a malformed uuid in plain text.
    @statusCode statusCode: 400;
    @body body: string;
  };

  @summary("Update some fields of an ingredient")
  @useAuth(BearerAuth)
  @patch
  @route("/ingredients/{id}")
  op updateIngredient(
    @path @format("uuid") id: string,
    @body body: {
      slug?: string;
      name_ko?: string;
      name_ja?: string;
      name_en?: string;
      category?: string;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: Ingredient;
  } | {
    @statusCode statusCode: 400 | 401 | 404 | 409;
    @body body: {
      error: string;
    };
  };

  @summary("Delete an ingredient")
  @useAuth(BearerAuth)
  @delete
  @route("/ingredients/{id}")
  op deleteIngredient(@path @format("uuid") id: string): {
    @statusCode statusCode: 204;
  } | {
    @statusCode statusCode: 401 | 404;
    @body body: {
      error: string;
    };
  };
}
