import "@typespec/http";

using Http;

namespace Rust;

@tag("diet")
@route("/diet/profile")
namespace Diet {
  model DietProfile {
    height_cm: float64;
    target_weight_kg: float64 | null;
    bmr_kcal: int32 | null;
    updated_at: utcDateTime;
  }

  @summary("Get my body profile")
  @useAuth(BearerAuth)
  @get
  op getProfile(): {
    @statusCode statusCode: 200;
    @body body: DietProfile;
  } | {
    @statusCode statusCode: 401 | 404;
    @body body: {
      error: string;
    };
  };

  @summary("Save my body profile")
  @useAuth(BearerAuth)
  @put
  op saveProfile(
    @body body: {
      height_cm: float64;
      target_weight_kg?: float64 | null;
      bmr_kcal?: int32 | null;
    },
  ): {
    @statusCode statusCode: 200;
    @body body: DietProfile;
  } | {
    @statusCode statusCode: 400 | 401;
    @body body: {
      error: string;
    };
  };

  @summary("Get my BMI and how far my goal weight is")
  @useAuth(BearerAuth)
  @get
  @route("/stats")
  op getStats(@query weight?: float64): {
    @statusCode statusCode: 200;
    @body body: {
      weight_kg: float64;
      bmi: float64;
      target_weight_kg: float64 | null;
      remaining_kg: float64 | null;
      remaining_kcal: float64 | null;
      walk_hours: float64 | null;
      walk_km: float64 | null;
      run_hours: float64 | null;
      run_km: float64 | null;
    };
  } | {
    @statusCode statusCode: 400 | 401 | 404;
    @body body: {
      error: string;
    };
  };
}
