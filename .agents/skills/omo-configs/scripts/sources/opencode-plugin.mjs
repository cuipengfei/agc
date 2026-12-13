import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sha256 } from '../lib.mjs';
import { packageRoot } from './omo.mjs';

export function collectPlugin({ root = process.env.OMO_PLUGIN_SRC || packageRoot('oh-my-openagent'), implementation = process.env.OMO_SCHEMA_SRC || packageRoot('oh-my-opencode') } = {}) {
  const schemaPath = join(root, 'oh-my-opencode.schema.json');
  if (!existsSync(schemaPath)) return { status: 'unavailable', reason: 'Installed plugin JSON schema unavailable' };
  const schemaText = readFileSync(schemaPath, 'utf8'), schema = JSON.parse(schemaText), implementationPath = join(implementation, 'dist/index.js');
  const bundle = existsSync(implementationPath) ? readFileSync(implementationPath, 'utf8') : '';
  const noticeOnly = /agents, tools,? and hooks are not active|agents, tools, hooks[^\n]*not active|OpenCode V2[^\n]*notice/i.test(bundle);
  const pkg = join(root, 'package.json');
  return { status: 'ok', schema, version: existsSync(pkg) ? JSON.parse(readFileSync(pkg, 'utf8')).version : 'fixture', availability: noticeOnly ? 'inactive' : 'unknown', reason: noticeOnly ? 'Installed OpenCode V2 adapter is notice-only; no agents/tools/hooks are activated' : 'Host activation has not been observed', sourceFiles: [{ path: schemaPath, sha256: sha256(schemaText), role: 'schema' }, ...(bundle ? [{ path: implementationPath, sha256: sha256(bundle), role: 'consumer' }] : [])] };
}
