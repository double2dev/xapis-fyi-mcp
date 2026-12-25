# XAPIs.fyi MCP Server (`xapis-fyi-mcp`)

Official **Model Context Protocol (MCP)** server for **[XAPIs.fyi](https://xapis.fyi/)** — the neutral Twitter / X API pricing calculator, scraping API comparison matrix, and `twitterapi.io` (HTTP 410) migration hub.

- **Zero API Keys Required**: Runs 100% locally via `stdio`.
- **Zero Scraping / Proxying**: Deterministic, verified 2026 pricing & migration data.
- **Interactive Web Calculator**: [https://xapis.fyi/](https://xapis.fyi/)
- **MCP Documentation & Directory**: [https://xapis.fyi/mcp/](https://xapis.fyi/mcp/)
- **410 Migration Hub**: [https://xapis.fyi/migrate-from-twitterapi-io/](https://xapis.fyi/migrate-from-twitterapi-io/)

---

## Quick Start (Claude Desktop, Cursor, Windsurf, Cline)

Add this entry to your MCP client configuration (`claude_desktop_config.json`, `.cursor/mcp.json`, or Windsurf MCP config):

```json
{
  "mcpServers": {
    "xapis-fyi": {
      "command": "npx",
      "args": ["-y", "xapis-fyi-mcp"]
    }
  }
}
```

### Run Locally From Source

```bash
git clone https://github.com/double2dev/xapis-fyi-mcp.git
cd xapis-fyi-mcp
npm install
npm run build
```

Then point your MCP client to `node /absolute/path/to/xapis-fyi-mcp/dist/index.js`.

---

## Available Tools (5) & Resources (1)

| Tool / Resource | Description |
| :--- | :--- |
| `calculate_x_api_cost` | Calculates monthly & annual bills across 8 verified 2026 providers (1K–100M tweets/mo) with Official X API savings and optional Apify `$5/mo` free credit deduction. |
| `compare_x_api_providers` | Returns the complete 2026 Twitter Scraping API & Official X pricing matrix (`pricePer1K`, `minMonthlyFee`, `freeTier`, `pros`, `bestFor`). |
| `get_twitterapi_io_migration_patch` | Generates copy-paste Before/After migration code (`python`, `node`, `curl`) and endpoint mappings for `twitterapi.io` HTTP 410 Gone errors. |
| `check_x_api_free_tier` | Compares Official X write-only free limits vs free read credits on Apify, ScrapeBadger, Scrapingdog, ScrapingBee, and Oxylabs. |
| `recommend_x_api_provider` | Recommends the optimal provider given monthly volume, workload (`side_project`, `indie_saas`, `ai_agent`, `enterprise`, `posting`), and write-access requirements. |
| `xapis://pricing-index/2026` | MCP Resource returning the full verified JSON dataset. |

---

## Example Prompts

- *"Calculate my monthly X API cost for 250,000 tweets/month and compare Official X vs Apify and SocialData."*
- *"My Python script using `api.twitterapi.io` is returning HTTP 410 Gone. Give me a drop-in migration patch to Apify."*
- *"Is there a free X API in 2026 for reading 10,000 tweets/month?"*

---

## Remote Transport (Streamable HTTP / SSE)

This package defaults to `stdio` for zero-config local execution in Claude Desktop and IDE agents. To expose it remotely over Streamable HTTP (e.g., on Cloudflare Workers or Node), swap `StdioServerTransport` in `src/index.ts` for `StreamableHTTPServerTransport` from `@modelcontextprotocol/sdk/server/streamableHttp.js`.

---

## License

MIT — see [LICENSE](./LICENSE). Maintained by [XAPIs.fyi](https://xapis.fyi/).
