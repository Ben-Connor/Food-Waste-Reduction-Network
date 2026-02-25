#!/usr/bin/env bash
set -euo pipefail

# Requires: GitHub CLI installed and authenticated

if [ $# -lt 1 ]; then
    echo "❌ Usage: $0 /path/to/.env /path/to/secrets"
    exit 1
fi

ENV_FILE="$1"

if [ ! -f "$ENV_FILE" ]; then
    echo "❌ File not found: $ENV_FILE"
    exit 1
fi

SECRETS_DIR="${2:-}"

if [[ -n "$SECRETS_DIR" && ! -d "$SECRETS_DIR" ]]; then
  echo "❌ Secrets directory not found: $SECRETS_DIR"
  exit 1
fi

if [ -z "${GH_REPO:-}" ]; then
    echo "❌ GH_REPO environment variable not set (format: owner/repo)"
    exit 1
fi

gh secret set --repo "$GH_REPO" --env-file "$ENV_FILE"

if [[ -n "$SECRETS_DIR" ]]; then
    shopt -s globstar
    {
    for file in "$SECRETS_DIR"/**/*; do
        [[ -f "$file" ]] || continue
        key=$(basename "$file" | tr '[:lower:]' '[:upper:]' | tr '-' '_' )
        value=$(<"$file")
        printf "%s=%s\n" "$key" "$value"
    done
    } | gh secret set --repo "$GH_REPO" --env-file -
fi

echo "✅ Secrets uploaded successfully."
