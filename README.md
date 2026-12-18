# playwright-proton-mcp

Minimal STDIO launcher for `@playwright/mcp` with credentials injected locally by Proton Pass CLI. The model receives secret **aliases**, not their values: use an alias such as `TEAMS_USERNAME` as the value in Playwright's form-fill/type tools. Playwright MCP substitutes the local value and redacts matches in tool responses.

## Setup

```sh
npm install
npm run build
npx playwright install chromium
```

Configure the MCP client to launch the server through Proton Pass from the repository root. The executable path in this example is relative to that working directory; identifiers are illustrative only:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "pass-cli",
      "args": [
        "run", "--", "node",
        "./dist/index.js"
      ],
      "env": {
        "PW_SECRET_TEAMS_USERNAME": "pass://Work/Teams/username",
        "PW_SECRET_TEAMS_PASSWORD": "pass://Work/Teams/password",
        "PW_SECRET_GITEA_USERNAME": "pass://Personal/Gitea/username",
        "PW_SECRET_GITEA_PASSWORD": "pass://Personal/Gitea/password"
      }
    }
  }
}
```

`pass-cli run` must resolve the references into child-process environment values. The server fails closed if any `PW_SECRET_*` value is empty or still begins with `pass://`. It moves resolved values into the `secrets` option and deletes the original environment variables before starting the MCP connection. Only the alias suffix is given to Playwright MCP (for example `PW_SECRET_TEAMS_USERNAME` becomes `TEAMS_USERNAME`). See [`src/index.ts`](src/index.ts) and [`src/secrets.ts`](src/secrets.ts). No credentials are committed or written by this project.

The `@playwright/mcp` secret facility substitutes aliases supplied to its form-fill/type tools and redacts exact secret matches in tool responses. It is a convenience, **not a security boundary**.

## Important limitations

This intentionally uses the upstream Playwright MCP tool surface directly. It does **not** add an `authenticate(service)` tool, service-specific domain allowlists, or a filtering proxy. Upstream exposes powerful browser tools, including arbitrary page evaluation and unsafe code execution. Its `network.allowedOrigins` option is not a security boundary and does not constrain redirects. Do not connect this server to an untrusted model/client or use it for high-value credentials without adding a reviewed tool filter and network isolation.

Secrets still exist in the `pass-cli` and Node process environments/memory and in browser form state while used. JavaScript strings cannot be zeroized reliably. A compromised host, MCP client, browser, or local process can observe them. Prompt injection in page content remains possible; redaction does not prevent transformed or indirect disclosure. This project makes no guarantee of absolute confidentiality.

## Tests

```sh
npm test
```

Tests use synthetic values only and verify environment extraction and rejection of unresolved references; they do not launch Proton Pass or a browser. See [`src/security.test.ts`](src/security.test.ts).
