#!/usr/bin/env node
import { createConnection } from '@playwright/mcp';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { extractSecrets } from './secrets.js';

const secrets = extractSecrets(process.env);

console.error(`[playwright-proton] Loaded ${Object.keys(secrets).length} secrets`);
const server = await createConnection({ secrets });
await server.connect(new StdioServerTransport());
