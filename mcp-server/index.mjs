#!/usr/bin/env node

import readline from "node:readline";
import { errorResponse, handleRequest } from "./server.mjs";

const lines = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

for await (const line of lines) {
  if (!line.trim()) continue;

  let request;
  try {
    request = JSON.parse(line);
  } catch {
    process.stdout.write(`${JSON.stringify(errorResponse(null, new Error("Invalid JSON")))}\n`);
    continue;
  }

  try {
    const result = await handleRequest(request);
    if (request.id !== undefined && result !== undefined) {
      process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id: request.id, result })}\n`);
    }
  } catch (error) {
    if (request.id !== undefined) {
      process.stdout.write(`${JSON.stringify(errorResponse(request.id, error))}\n`);
    }
  }
}
