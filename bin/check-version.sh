#!/usr/bin/env bash
# Confirm the plugin header, readme.txt Stable tag, and optional git tag match.
set -euo pipefail

cd "$(dirname "$0")/.."

mapfile -t main_files < <(grep -l -E '^[[:space:]]*\*?[[:space:]]*Plugin Name:' ./*.php || true)

if [ "${#main_files[@]}" -ne 1 ]; then
	echo "Expected exactly one plugin main file with a Plugin Name header." >&2
	exit 1
fi

main_file="${main_files[0]}"
header_version="$(awk -F: '/^[[:space:]]*\*?[[:space:]]*Version:/ { gsub(/^[ \t]+|[ \t]+$/, "", $2); print $2; exit }' "$main_file")"
readme_version="$(awk -F: '/^Stable tag:/ { gsub(/^[ \t]+|[ \t]+$/, "", $2); print $2; exit }' readme.txt)"

if [ -z "$header_version" ] || [ -z "$readme_version" ]; then
	echo "Could not read plugin or readme version." >&2
	exit 1
fi

if [ "$header_version" != "$readme_version" ]; then
	echo "Version mismatch: header ${header_version} vs readme.txt ${readme_version}." >&2
	exit 1
fi

if [ "${1:-}" != "" ]; then
	tag="${1#v}"
	if [ "$tag" != "$header_version" ]; then
		echo "Version mismatch: tag ${1} vs plugin ${header_version}." >&2
		exit 1
	fi
fi

echo "Version ${header_version} is consistent."
