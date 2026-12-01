#!/usr/bin/env bash
# Keep plugins/rapidly-claude, the folder Claude Code installs and Claude's plugin directory
# reviews, in step with plugins/rapidly, the folder Codex, ChatGPT and Cursor read.
#
# Claude's directory accepts only the files Claude reads from a plugin folder that isn't from a
# Verified organisation, so Claude gets its own folder without mcp.json (the OpenAI connection
# with its auth block) or the other tools' manifests. Its skills, .mcp.json and icon are copies.
# Edit them in plugins/rapidly, then run this script.
#
# Usage: scripts/sync-claude-plugin.sh          copy the shared files across
#        scripts/sync-claude-plugin.sh --check  copy nothing; exit 1 if the folders differ
set -euo pipefail

repo_root="$(cd "$(dirname "$0")/.." && pwd)"
source_dir="$repo_root/plugins/rapidly"
claude_dir="$repo_root/plugins/rapidly-claude"

version_of() {
  python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' "$1"
}

if [[ "${1:-}" == "--check" ]]; then
  status=0
  diff -r "$source_dir/skills" "$claude_dir/skills" || status=1
  cmp "$source_dir/.mcp.json" "$claude_dir/.mcp.json" || status=1
  cmp "$source_dir/assets/icon.png" "$claude_dir/.claude-plugin/icon.png" || status=1
  claude_version="$(version_of "$claude_dir/.claude-plugin/plugin.json")"
  for manifest in "$source_dir/plugin.json" "$source_dir/.cursor-plugin/plugin.json"; do
    if [[ "$(version_of "$manifest")" != "$claude_version" ]]; then
      echo "Version differs from Claude's $claude_version: $manifest" >&2
      status=1
    fi
  done
  if [[ $status -ne 0 ]]; then
    echo "plugins/rapidly-claude is out of step. Run scripts/sync-claude-plugin.sh." >&2
  else
    echo "plugins/rapidly-claude matches plugins/rapidly."
  fi
  exit $status
fi

rm -rf "$claude_dir/skills"
cp -R "$source_dir/skills" "$claude_dir/skills"
cp "$source_dir/.mcp.json" "$claude_dir/.mcp.json"
cp "$source_dir/assets/icon.png" "$claude_dir/.claude-plugin/icon.png"
find "$claude_dir" -name .DS_Store -delete
echo "Copied skills, .mcp.json and the icon into plugins/rapidly-claude."
