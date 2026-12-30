# 12happy MCP server

<a href="https://www.producthunt.com/posts/12happy?utm_source=badge-featured&utm_medium=badge&ref=github-readme" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1359880&theme=light" alt="12happy - Featured on Product Hunt" width="250" height="54" /></a>

[![12happyhq/12happy-mcp MCP server](https://glama.ai/mcp/servers/12happyhq/12happy-mcp/badges/score.svg)](https://glama.ai/mcp/servers/12happyhq/12happy-mcp) [![12happy MCP server on AI Agents Listing](https://aiagentslisting.com/12happy-mcp-server/badge.svg?claim=4f7347c3c369a5af4d2218b55ed67e67)](https://aiagentslisting.com/mcp/12happy-mcp-server)

Uptime monitoring you can talk to. There are two [Model Context Protocol](https://modelcontextprotocol.io) servers:

- **[Check a site without an account](#check-a-site-without-an-account):** a hosted address you add to your assistant. No account and no API key.
- **[Manage your monitors](#manage-your-monitors-with-an-api-key):** this package, which runs on your computer with an API key.

## Check a site without an account

Add this address as a custom MCP server (streamable HTTP):

```
https://mcp.12hpy.com/v1
```

It has one tool, `check_website`. Give it a public website address, and it answers whether the site is up or down from Amsterdam, New York and Tel Aviv, with the HTTP status, the response time and the days left on the SSL certificate, plus a link to start monitoring that site. It checks once, when you ask. It can't see or change your monitors.

The answer for www.12hpy.com on 27 December 2026, 14:30 UTC, without the link:

```
www.12hpy.com is UP from all 3 locations.
- Amsterdam: up, HTTP 200, 51 ms
- New York: up, HTTP 200, 76 ms
- Tel Aviv: up, HTTP 200, 200 ms
SSL certificate: valid, 80 days left.
```

We keep the address and the result for two days: [privacy policy](https://www.12hpy.com/privacy).

### Set it up

These steps follow each app's own documentation, read on 27 December 2026.

**ChatGPT** ([docs](https://developers.openai.com/plugins/deploy/connect-chatgpt)): on the web, open [Plugins](https://chatgpt.com/plugins), select the plus button, then **Add custom MCP server**. Enter a name and the address, choose **No authentication**, accept the risk warning and select **Create as a plugin**. Install the plugin, start a new conversation, type `@` and select it. OpenAI's [help page](https://help.openai.com/en/articles/12584461) lists this for ChatGPT Business, Enterprise and Edu; on Business, only admins and owners can add one.

**Claude on the web and Claude Desktop** ([docs](https://support.claude.com/en/articles/11175166)): on the [connectors page](https://claude.ai/customize/connectors), select **+ Add**, then **Add custom connector**. Enter the address, select **Continue**, check that **Sign-in method** says **No sign-in**, and select **Add**. In a conversation, turn it on under **+** > **Connectors**. Claude's Free plan allows one custom connector. On Team and Enterprise, an owner adds it first.

**Claude Code** ([docs](https://code.claude.com/docs/en/mcp)):

```bash
claude mcp add --transport http 12happy-check https://mcp.12hpy.com/v1
```

**Grok Build (formerly Cursor)** ([docs](https://cursor.com/docs/mcp)): add this to `~/.cursor/mcp.json`, or to `.cursor/mcp.json` in a project:

```json
{
  "mcpServers": {
    "12happy-check": {
      "url": "https://mcp.12hpy.com/v1"
    }
  }
}
```

**VS Code** ([docs](https://code.visualstudio.com/docs/agent-customization/mcp-servers)): with **Copilot** selected in the chat, run **Chat: Open Customizations** and select **MCP Servers**. Select **Add Server** (+) in the **User** group, then **HTTP**. Enter the address, `12happy-check` as the server ID, then **Global** > **Copilot Global**.

**Antigravity** ([docs](https://antigravity.google/docs/mcp)):

```bash
agy mcp add --type http 12happy-check https://mcp.12hpy.com/v1
```

**Gemini CLI** ([docs](https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md)), for company licenses and paid API keys:

```bash
gemini mcp add --transport http 12happy-check https://mcp.12hpy.com/v1
```

## Manage your monitors with an API key

This package connects your [12happy](https://www.12hpy.com/) monitors to Claude, Grok Build (formerly Cursor), VS Code and any other MCP client, so you can ask:

- "Is anything down right now?"
- "Watch https://api.example.com/health every minute and alert the #ops Slack channel."
- "Why did the checkout monitor fail last night, and from which locations?"
- "What was our uptime and p95 response time for the API last month?"
- "Silence alerts for 20 minutes while I deploy."
- "Tell me if the nightly backup stops running."

12happy checks from New York, Amsterdam and Tel Aviv, and by default confirms a failure from a second location before it opens an incident, so one flaky network path doesn't page you.

### What you need

- A 12happy account. Every plan includes API access: one key on the [Free plan](https://www.12hpy.com/free-uptime-monitoring), as many as you need on Pro and Agency. [Start free](https://app.12hpy.com/).
- An **API key**: in the [console](https://app.12hpy.com/), open **API keys** and choose **Create key**. Pick the scopes the assistant should have. A key with only the read scopes can't change anything.
- Node.js 20 or later.

### Install

#### Claude Code

```bash
claude mcp add 12happy -e TWELVEHAPPY_API_KEY=mon_live_... -- npx -y 12happy-mcp
```

#### Claude Desktop

Add this to `claude_desktop_config.json` (Settings → Developer → Edit Config), then restart Claude:

```json
{
  "mcpServers": {
    "12happy": {
      "command": "npx",
      "args": ["-y", "12happy-mcp"],
      "env": { "TWELVEHAPPY_API_KEY": "mon_live_..." }
    }
  }
}
```

#### Grok Build (formerly Cursor)

Add the same block to `~/.cursor/mcp.json`, or to `.cursor/mcp.json` in a project.

#### VS Code

Add this to `.vscode/mcp.json`. VS Code asks for the key once and stores it securely:

```json
{
  "inputs": [
    { "type": "promptString", "id": "twelvehappy-key", "description": "12happy API key", "password": true }
  ],
  "servers": {
    "12happy": {
      "command": "npx",
      "args": ["-y", "12happy-mcp"],
      "env": { "TWELVEHAPPY_API_KEY": "${input:twelvehappy-key}" }
    }
  }
}
```

### Tools

| Tool | What it does |
|---|---|
| `get_overview` | Monitors up, down, slow and paused; open incidents; uptime over N days |
| `list_monitors` | All monitors, filterable by status or text |
| `get_monitor` | One monitor's settings and latest results per location |
| `get_uptime_report` | Uptime % and p50/p95/p99 response time for any period or location |
| `list_incidents` | Outages and slowdowns, with cause and confirming locations |
| `list_alert_channels` | Email, Slack, Microsoft Teams, Discord, PagerDuty, webhook, SMS and other channels, and their health |
| `list_regions` | The locations checks can run from |
| `create_monitor` | Watch a URL, keyword, hostname (ping, DNS, SSL certificate) or TCP port, or a cron job by heartbeat: it returns the URL the job calls when it finishes |
| `update_monitor` | Change target, interval, locations, keyword, timeout or slow threshold |
| `pause_monitor` | Pause or resume, keeping history |
| `check_now` | Run a check immediately |
| `delete_monitor` | Delete a monitor and its history (assistants are told to confirm first) |
| `acknowledge_incident` | Take ownership and stop escalation |
| `start_maintenance` | Silence alerts or pause checks for a deploy |
| `set_monitor_alerts` | Choose which channels a monitor alerts, with escalation delays |

Read-only tools are marked as such, and `delete_monitor` is marked destructive, so clients that ask before risky actions will ask.

### Settings

| Variable | |
|---|---|
| `TWELVEHAPPY_API_KEY` | Required. A key from the console's API keys page. |
| `TWELVEHAPPY_ORG` | Optional. Agencies and resellers: the client organization to act on by default. Every tool also takes an `organization` argument. |
| `TWELVEHAPPY_API_URL` | Optional. Defaults to `https://be.12hpy.com/v1`. |

### Security

- The key is sent only to the 12happy API, as a bearer token, and is never logged.
- Scopes are enforced by the API: a key without `monitors:write` gets a clear "missing scope" error rather than a change.
- Revoke a key at any time from the API keys page; it stops working immediately.

## Develop

```bash
npm install
npm run build
npm run inspect          # opens the MCP Inspector
node --env-file=.env test/smoke.mjs <test-organization-id>
```

The API reference is at [be.12hpy.com/docs/api](https://be.12hpy.com/docs/api).

## License

MIT
