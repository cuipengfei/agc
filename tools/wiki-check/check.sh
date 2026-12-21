#!/usr/bin/env bash
set -euo pipefail

check_wiki() {
  local output errors unref
  output=$(python3 tools/wiki-check/check_evidence.py .)
  printf '%s\n' "$output"
  errors=$(printf '%s\n' "$output" | awk '/Evidence errors/{flag=1;next}/Unreferenced raw files/{flag=0}flag && NF && !/^\(none\)$/{count++}END{print count+0}')
  unref=$(printf '%s\n' "$output" | awk '/Unreferenced raw files/{flag=1;next}/Summary/{flag=0}flag && NF && !/^\(none\)$/{count++}END{print count+0}')
  if (( errors > 0 || unref > 0 )); then
    echo "Wiki evidence check failed: $errors evidence errors, $unref unreferenced raw files" >&2
    return 1
  fi
  echo 'Wiki evidence check passed (suspects are informational)'
}

if [[ ${1:-} == --staged ]]; then
  if [[ $# != 1 ]]; then
    echo 'Usage: bash tools/wiki-check/check.sh [--staged]' >&2
    exit 2
  fi
  root=$(git rev-parse --show-toplevel)
  cd "$root"
  snapshot=$(mktemp -d "${TMPDIR:-/tmp}/agc-wiki-check.XXXXXXXX")
  trap 'rm -rf -- "$snapshot"' EXIT
  git diff --cached --name-only --no-renames -z > "$snapshot/changed"
  wiki=false
  while IFS= read -r -d '' path; do
    case "$path" in
      tools/wiki-check/*|wiki/*|raw/*|.pre-commit-config.yaml|.github/workflows/repo-checks.yml) wiki=true ;;
    esac
  done < "$snapshot/changed"
  if [[ $wiki == false ]]; then
    echo 'Wiki evidence check: no relevant staged changes'
    exit 0
  fi

  mkdir "$snapshot/tree"
  git checkout-index --all --prefix="$snapshot/tree/"
  env -u GIT_DIR -u GIT_WORK_TREE -u GIT_INDEX_FILE -u GIT_COMMON_DIR bash "$snapshot/tree/tools/wiki-check/check.sh"
  exit
fi

if [[ $# != 0 ]]; then
  echo 'Usage: bash tools/wiki-check/check.sh [--staged]' >&2
  exit 2
fi

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
cd "$root"
check_wiki
