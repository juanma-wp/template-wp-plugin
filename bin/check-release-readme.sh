#!/usr/bin/env bash
# Validate WordPress.org readme.txt fields required for a tagged release.
set -euo pipefail

cd "$(dirname "$0")/.."

version="${1:-}"
if [ -z "$version" ]; then
	echo "Usage: bin/check-release-readme.sh <version-or-tag>" >&2
	exit 2
fi

version="${version#v}"

stable="$(awk -F: '/^Stable tag:/ { gsub(/^[ \t]+|[ \t]+$/, "", $2); print $2; exit }' readme.txt)"
tested="$(awk -F: '/^Tested up to:/ { gsub(/^[ \t]+|[ \t]+$/, "", $2); print $2; exit }' readme.txt)"

if [ -z "$stable" ]; then
	echo "readme.txt is missing Stable tag." >&2
	exit 1
fi
if [ "$stable" != "$version" ]; then
	echo "Stable tag ${stable} does not match release ${version}." >&2
	exit 1
fi
if [ -z "$tested" ]; then
	echo "readme.txt is missing Tested up to." >&2
	exit 1
fi
if ! printf '%s\n' "$tested" | grep -Eq '^[0-9]+\.[0-9]+(\.[0-9]+)?$'; then
	echo "Tested up to must look like 6.5 or 6.5.0, got: ${tested}." >&2
	exit 1
fi
if ! grep -Eq "^== Changelog ==" readme.txt; then
	echo "readme.txt is missing a Changelog section." >&2
	exit 1
fi
if ! grep -Eq "^= ${version} =" readme.txt; then
	echo "readme.txt Changelog is missing an entry for ${version}." >&2
	exit 1
fi
if [ -f docs/changelog.md ] && ! grep -Eq "^## \\[?${version}\\]?" docs/changelog.md; then
	echo "docs/changelog.md is missing an entry for ${version}." >&2
	exit 1
fi

echo "readme.txt is valid for release ${version} (Tested up to: ${tested})."
