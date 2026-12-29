/**
 * What the assistant reads: "locations", never "regions" (tool, argument and field names stay), and a second
 * location confirms a failure by default, not always. No key or network needed.
 */
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'test', version: '1' });
await client.connect(new StdioClientTransport({
  command: 'node',
  args: ['dist/index.js'],
  env: { ...process.env, TWELVEHAPPY_API_KEY: 'fake-key-for-tests', TWELVEHAPPY_API_URL: 'http://127.0.0.1:9/v1' },
}));

const texts = { instructions: client.getInstructions() };
const { tools } = await client.listTools();
for (const tool of tools) {
  texts[tool.name] = `${tool.title ?? ''} ${tool.description}`;
  for (const [arg, schema] of Object.entries(tool.inputSchema.properties ?? {})) texts[`${tool.name}.${arg}`] = schema.description ?? '';
}
await client.close();

assert.ok(tools.length >= 15, `${tools.length} tools`);
assert.match(texts.instructions, /By default, an incident opens after a second location confirms the failure\./);
for (const [where, text] of Object.entries(texts)) {
  assert.doesNotMatch(text.replaceAll('list_regions', ''), /\bregions?\b|quorum/i, where);
}
console.log('wording: ok');
