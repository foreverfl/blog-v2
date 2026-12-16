import "@typespec/http";
import "./auth/auth.tsp";
import "./go/hackernews.tsp";
import "./go/health.tsp";
import "./go/ur.tsp";
import "./haskell/health.tsp";
import "./rust/anime.tsp";
import "./rust/assets.tsp";
import "./rust/bug-reports.tsp";
import "./rust/comments.tsp";
import "./rust/diet.tsp";
import "./rust/github.tsp";
import "./rust/hackernews.tsp";
import "./rust/health.tsp";
import "./rust/import.tsp";
import "./rust/likes.tsp";
import "./rust/places.tsp";
import "./rust/posts.tsp";
import "./rust/recipe.tsp";

using Http;

@service(#{ title: "Auth API" })
@server("http://localhost:3001", "Local")
@server("https://api.mogumogu.dev/auth", "Production")
namespace Auth {}

@service(#{ title: "Go API" })
@server("http://localhost:3003", "Local")
@server("https://api.mogumogu.dev/go", "Production")
namespace Go {}

@service(#{ title: "Haskell API" })
@server("http://localhost:3004", "Local")
@server("https://api.mogumogu.dev/haskell", "Production")
namespace Haskell {}

@service(#{ title: "Rust API" })
// Decorators apply bottom-up, so the last @server is listed first in the yaml.
@server("http://localhost:3002", "Local")
@server("https://api.mogumogu.dev/rust", "Production")
namespace Rust {}
