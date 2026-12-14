import "@typespec/http";

using Http;

namespace Auth;

model AuthErrorBody {
  error: string;
}

@tag("health")
@route("/health")
namespace Health {
  @summary("Check that the server is up")
  @get
  op check(): {
    @statusCode statusCode: 200;
    @header contentType: "text/plain";
    @body body: "ok";
  };
}

@tag("login")
namespace Login {
  @summary("Start OAuth login with a provider")
  @route("/login/{provider}")
  @get
  op login(@path provider: string): {
    @statusCode statusCode: 307;
    @header location: string;
  } | {
    @statusCode statusCode: 400 | 500;
    @body body: AuthErrorBody;
  };

  @summary("Start Google login for the CLI")
  @route("/login-cli")
  @get
  op loginCli(): {
    @statusCode statusCode: 307;
    @header location: string;
  } | {
    @statusCode statusCode: 400 | 500;
    @body body: AuthErrorBody;
  };
}

@tag("callback")
@route("/callback/{provider}")
namespace Callback {
  @summary("Finish OAuth login and redirect to the frontend with an access token")
  @get
  op callback(@path provider: string, @query code: string, @query state: string): {
    @statusCode statusCode: 307;
    @header location: string;
    @header("Set-Cookie") setCookie: string;
  } | {
    @statusCode statusCode: 400 | 401 | 500 | 502;
    @body body: AuthErrorBody;
  };
}

@tag("refresh")
@route("/refresh")
namespace Refresh {
  @summary("Get a new access token with the refresh token cookie")
  @useAuth(ApiKeyAuth<ApiKeyLocation.cookie, "refresh_token">)
  @post
  op refresh(): {
    @statusCode statusCode: 200;
    @body body: {
      access_token: string;
      token_type: "Bearer";
      expires_in: int64;
    };
  } | {
    @statusCode statusCode: 401 | 500;
    @body body: AuthErrorBody;
  };
}

@tag("logout")
@route("/logout")
namespace Logout {
  @summary("Revoke the refresh token and clear its cookie")
  @post
  op logout(@cookie refresh_token?: string): {
    @statusCode statusCode: 200;
    @header("Set-Cookie") setCookie: string;
    @body body: {
      message: "logged out";
    };
  } | {
    @statusCode statusCode: 500;
    @body body: AuthErrorBody;
  };
}

@tag("me")
@route("/me")
namespace Me {
  @summary("Get the signed-in user")
  @get
  op me(@header authorization: string): {
    @statusCode statusCode: 200;
    @body body: {
      id: string;
      email: string;
      username: string;
      photo: string | null;
      auth_provider: string;
    };
  } | {
    @statusCode statusCode: 401 | 500;
    @body body: AuthErrorBody;
  };
}
