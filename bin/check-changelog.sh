#!/usr/bin/env bash
# Fail a PR that changes plugin code without editing the readme.txt changelog.
set -euo pipefail

cd "$(dirname "$0")/.."

base="${1:-}"
if [ -z "$base" ]; then
	echo "Usage: bin/check-changelog.sh <base-sha>" >&2
	exit 2
fi

if [ "${NO_CHANGELOG:-}" = "1" ]; then
	echo "Changelog check skipped (no-changelog)."
	exit 0
fi

changed="$(git diff --name-only "${base}...HEAD")"
needs=0
while IFS= read -r path; do
	[ -z "$path" ] && continue
	case "$path" in
		*.php | blocks/* | build/* | languages/*)
			needs=1
			;;
	esac
done << EOF
$changed
EOF

if [ "$needs" -eq 0 ]; then
	echo "No plugin code changes. Changelog not required."
	exit 0
fi

changelog_body() {
	awk '
		/^== Changelog ==/ { on = 1 }
		on && /^== / && !/^== Changelog ==/ { exit }
		on { print }
	'
}

old_log="$(git show "${base}:readme.txt" 2>/dev/null | changelog_body || true)"
new_log="$(git show "HEAD:readme.txt" 2>/dev/null | changelog_body || true)"

normalize() {
	printf '%s\n' "$1" | sed '/^[[:space:]]*$/d'
}

if [ "$(normalize "$old_log")" != "$(normalize "$new_log")" ]; then
	if printf '%s\n' "$new_log" | grep -Eq '^= |^\* '; then
		echo "Changelog section of readme.txt was updated."
		exit 0
	fi
fi

echo "Plugin code changed but the readme.txt Changelog section did not." >&2
echo "Add a changelog entry, or label the pull request no-changelog." >&2
exit 1
