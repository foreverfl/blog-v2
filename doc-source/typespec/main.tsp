import "@typespec/http";
import "./auth/auth.tsp";
import "./rust/bug-reports.tsp";
import "./rust/diet.tsp";
import "./rust/github.tsp";
import "./rust/hackernews.tsp";
import "./rust/health.tsp";
import "./rust/import.tsp";
import "./rust/likes.tsp";
import "./rust/places.tsp";

using Http;

@service(#{ title: "Auth API" })
@server("http://localhost:3001", "Local")
@server("https://api.mogumogu.dev/auth", "Production")
namespace Auth {}

@service(#{ title: "Rust API" })
// Decorators apply bottom-up, so the last @server is listed first in the yaml.
@server("http://localhost:3002", "Local")
@server("https://api.mogumogu.dev/rust", "Production")
namespace Rust {}
