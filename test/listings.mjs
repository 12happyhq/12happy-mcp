// The files the galleries read (Trello #351): every JSON parses, each points at the hosted no-login server with
// the listing's own ?src=, the Claude Code marketplace names a plugin folder that exists, and none carries a key.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const json = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const HOST = 'https://mcp.12hpy.com/v1';

const remote = (path, pick, src) => {
  const server = pick(json(path));
  assert.ok(server, `${path} names no server`);
  assert.equal(server.url ?? server.serverUrl ?? server.httpUrl, `${HOST}?src=${src}`, path);
  assert.ok(!JSON.stringify(server).match(/key|token|authorization|header/i), `${path} must carry no credential`);
  return server;
};

assert.equal(remote('gemini-extension.json', (j) => j.mcpServers['12happy'], 'gemini').httpUrl, `${HOST}?src=gemini`);
assert.equal(remote('plugins/claude-code/.mcp.json', (j) => j.mcpServers['12happy'], 'claude').type, 'http');
remote('plugins/cursor/mcp.json', (j) => j.mcpServers['12happy'], 'cursor');
// Antigravity reads mcp_config.json; mcp.json is read only when plugin.json declares an agent-plugins.org $schema, which ours does not.
remote('plugins/antigravity/mcp_config.json', (j) => j.mcpServers['12happy'], 'gemini');
assert.ok(!existsSync(new URL('../plugins/antigravity/mcp.json', import.meta.url)), 'plugins/antigravity/mcp.json is never loaded: the file is mcp_config.json');

const market = json('.claude-plugin/marketplace.json');
for (const plugin of market.plugins) assert.ok(existsSync(new URL(`../${plugin.source}/.claude-plugin/plugin.json`, import.meta.url)), `${plugin.source} has no plugin.json`);

for (const path of ['plugins/claude-code/.claude-plugin/plugin.json', 'plugins/cursor/.cursor-plugin/plugin.json', 'plugins/antigravity/plugin.json', 'gemini-extension.json']) {
  const j = json(path);
  assert.equal(j.name, '12happy-check', path);
  assert.match(j.version, /^\d+\.\d+\.\d+$/, path);
  assert.ok(j.description && !/free|price|\$/i.test(j.description.replace(/No account and no API key/, '')), `${path}: no promotion in the description`);
}
for (const logo of ['plugins/cursor/logo.png', 'plugins/antigravity/logo.png']) assert.ok(existsSync(new URL(`../${logo}`, import.meta.url)), logo);

// Two records in the MCP Registry: the package manages monitors, the hosted server only checks a site.
assert.equal(json('server.json').remotes, undefined, 'the package record must not name the hosted server');
assert.deepEqual(json('server-check.json').remotes, [{ type: 'streamable-http', url: HOST }]);
console.log('listings: ok');
