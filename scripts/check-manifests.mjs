#!/usr/bin/env node
// Check every JSON manifest in this repository: it parses, it has the fields its format
// requires, and the versions that describe the same plugin release agree.
// Usage: node scripts/check-manifests.mjs   (exit 1 if any file fails)
//
// Required fields come from each format's schema or documentation:
// - server.json: the MCP Registry server schema it names in $schema (name, description, version).
// - plugins/rapidly/plugin.json and mcp.json: the Agent Plugins 1.0.0 schemas they name in $schema.
// - Claude, Cursor and Codex plugin and marketplace files: each vendor's plugin documentation.
// - lhm.plugin.json: LobeHub publishes no schema, so the fields the listing carries today.
// Any other JSON file fails until its kind is added below, so a new manifest can't go unchecked.
//
// Version rule. One plugin release is shipped three ways, and these must carry the same version:
//   plugins/rapidly/plugin.json                       (Codex, ChatGPT)
//   plugins/rapidly/.cursor-plugin/plugin.json        (Cursor)
//   plugins/rapidly-claude/.claude-plugin/plugin.json (Claude Code)
// Why: every plugin version bump (2.1.0 to 2.1.3, pull requests 9, 10, 22 and 23) moved all of
// them together, and scripts/sync-claude-plugin.sh --check already demands it. A marketplace
// entry that states a version must match the plugin it points at.
// Not in the rule: server.json's version is the MCP Registry package (2.0.0, see
// RELEASE-NOTES-2.0.0.md), which moves only with a Registry publish, and lhm.plugin.json's is
// LobeHub's listing (1.0.1). Neither moved with any plugin release.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const RELEASE = [
  "plugins/rapidly/plugin.json",
  "plugins/rapidly/.cursor-plugin/plugin.json",
  "plugins/rapidly-claude/.claude-plugin/plugin.json",
];

const MCP_REGISTRY_SCHEMA = /^https:\/\/static\.modelcontextprotocol\.io\/schemas\/[\w.-]+\/server\.schema\.json$/;

const get = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function requireStrings(obj, paths, where = "") {
  return paths
    .filter((p) => typeof get(obj, p) !== "string" || get(obj, p).trim() === "")
    .map((p) => `missing ${where}${p}`);
}

function checkMcpServers(json, { agentPlugins = false } = {}) {
  if (!isObject(json.mcpServers) || Object.keys(json.mcpServers).length === 0) {
    return ["missing mcpServers"];
  }
  return Object.entries(json.mcpServers).flatMap(([name, server]) => {
    const where = `mcpServers.${name}.`;
    if (!isObject(server)) return [`mcpServers.${name} is not an object`];
    if (server.type === "stdio" || (!agentPlugins && server.command !== undefined)) {
      return requireStrings(server, ["command"], where);
    }
    const errors = requireStrings(server, ["type", "url"], where);
    if (agentPlugins && server.type && !["streamable-http", "sse"].includes(server.type)) {
      errors.push(`${where}type "${server.type}" is not stdio, streamable-http or sse`);
    }
    return errors;
  });
}

// Each marketplace entry must name a plugin folder that holds that plugin's manifest.
// A source that isn't a local path (a GitHub or npm source) isn't resolved.
function checkMarketplaceEntries(json, manifestPath, sourceOf, entryFields = []) {
  if (!Array.isArray(json.plugins) || json.plugins.length === 0) return ["missing plugins"];
  return json.plugins.flatMap((entry, i) => {
    const where = `plugins[${i}].`;
    const errors = requireStrings(entry, ["name", ...entryFields], where);
    if (entry.source === undefined) errors.push(`missing ${where}source`);
    const source = sourceOf(entry);
    if (typeof source !== "string") return errors;
    const target = posix.join(source, manifestPath);
    const plugin = manifests.get(target);
    if (!existsSync(join(root, target))) {
      errors.push(`${where}source ${source} has no ${manifestPath}`);
    } else if (plugin?.json) {
      if (typeof plugin.json.name === "string" && plugin.json.name !== entry.name) {
        errors.push(`${where}name "${entry.name}" differs from ${target} "${plugin.json.name}"`);
      }
      if (entry.version !== undefined && entry.version !== plugin.json.version) {
        errors.push(`${where}version ${entry.version} differs from ${target} ${plugin.json.version}`);
      }
    }
    return errors;
  });
}

function checkReleaseVersion(json, file) {
  const errors = requireStrings(json, ["version"]);
  const reference = manifests.get(RELEASE[0])?.json;
  if (file !== RELEASE[0] && typeof json.version === "string" && reference && json.version !== reference.version) {
    errors.push(`version ${json.version} differs from ${RELEASE[0]} ${reference.version}`);
  }
  return errors;
}

const localPath = (e) => (typeof e.source === "string" ? e.source : undefined);
const codexPath = (e) => localPath(e) ?? (get(e, "source.source") === "local" ? get(e, "source.path") : undefined);

const KINDS = {
  "server.json": {
    kind: "MCP Registry server",
    check: (json) => {
      const errors = requireStrings(json, ["$schema", "name", "description", "version"]);
      if (json.$schema && !MCP_REGISTRY_SCHEMA.test(json.$schema)) errors.push("$schema is not an MCP Registry server schema");
      if (typeof json.name === "string" && !/^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/.test(json.name)) {
        errors.push(`name "${json.name}" is not namespace/name`);
      }
      if (typeof json.description === "string" && json.description.length > 100) {
        errors.push(`description is ${json.description.length} characters; the Registry allows 100`);
      }
      (json.remotes ?? []).forEach((remote, i) => errors.push(...requireStrings(remote, ["type", "url"], `remotes[${i}].`)));
      return errors;
    },
  },
  "lhm.plugin.json": {
    kind: "LobeHub listing",
    check: (json) =>
      requireStrings(json, ["identifier", "name", "description", "version", "author", "homepage", "icon", "category", "cloudEndpoint"]),
  },
  "plugins/rapidly/plugin.json": {
    kind: "Agent Plugins plugin for Codex and ChatGPT",
    check: (json) => {
      const errors = requireStrings(json, ["$schema", "name"]);
      if (json.$schema && json.$schema !== "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json") {
        errors.push("$schema is not the Agent Plugins 1.0.0 plugin schema");
      }
      if (typeof json.name === "string" && !/^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(json.name)) {
        errors.push(`name "${json.name}" breaks the Agent Plugins name pattern`);
      }
      return errors;
    },
  },
  "plugins/rapidly/mcp.json": {
    kind: "Agent Plugins MCP config",
    check: (json) => {
      const errors = requireStrings(json, ["$schema"]);
      if (json.$schema && json.$schema !== "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json") {
        errors.push("$schema is not the Agent Plugins 1.0.0 MCP schema");
      }
      return [...errors, ...checkMcpServers(json, { agentPlugins: true })];
    },
  },
  "plugins/rapidly/.cursor-plugin/plugin.json": {
    kind: "Cursor plugin",
    check: (json) => requireStrings(json, ["name"]),
  },
  "plugins/rapidly-claude/.claude-plugin/plugin.json": {
    kind: "Claude Code plugin",
    check: (json) => requireStrings(json, ["name"]),
  },
  "plugins/rapidly/.mcp.json": { kind: "Cursor MCP config", check: (json) => checkMcpServers(json) },
  "plugins/rapidly-claude/.mcp.json": { kind: "Claude Code MCP config", check: (json) => checkMcpServers(json) },
  ".claude-plugin/marketplace.json": {
    kind: "Claude Code marketplace",
    check: (json) => [
      ...requireStrings(json, ["name", "owner.name"]),
      ...checkMarketplaceEntries(json, ".claude-plugin/plugin.json", localPath),
    ],
  },
  ".cursor-plugin/marketplace.json": {
    kind: "Cursor marketplace",
    check: (json) => [
      ...requireStrings(json, ["name", "owner.name"]),
      ...checkMarketplaceEntries(json, ".cursor-plugin/plugin.json", localPath),
    ],
  },
  ".agents/plugins/marketplace.json": {
    kind: "Codex marketplace",
    check: (json) => [
      ...requireStrings(json, ["name"]),
      ...checkMarketplaceEntries(json, "plugin.json", codexPath, [
        "policy.installation",
        "policy.authentication",
        "category",
      ]),
    ],
  },
};

const listed = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z", "*.json"], {
  cwd: root,
  encoding: "utf8",
})
  .split("\0")
  .filter(Boolean);
const files = [...new Set([...Object.keys(KINDS), ...listed])].sort();

// Parse everything first, so cross-file checks can read the other manifests.
const manifests = new Map(
  files.map((file) => {
    const path = join(root, file);
    if (!existsSync(path)) return [file, { error: "file is missing" }];
    try {
      return [file, { json: JSON.parse(readFileSync(path, "utf8")) }];
    } catch (err) {
      return [file, { error: `invalid JSON: ${err.message}` }];
    }
  }),
);

let passed = 0;
let failed = 0;
for (const file of files) {
  const { json, error } = manifests.get(file);
  const spec = KINDS[file];
  let errors;
  if (error) errors = [error];
  else if (!spec) errors = ["not a known manifest; add its kind to scripts/check-manifests.mjs"];
  else if (!isObject(json)) errors = ["top level is not a JSON object"];
  else errors = [...spec.check(json), ...(RELEASE.includes(file) ? checkReleaseVersion(json, file) : [])];

  if (errors.length === 0) {
    passed++;
    console.log(`ok    ${file} (${spec.kind})`);
  } else {
    failed++;
    console.log(`FAIL  ${file}: ${errors.join("; ")}`);
  }
}

console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
