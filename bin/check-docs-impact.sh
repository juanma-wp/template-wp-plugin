#!/usr/bin/env bash
# Fail a PR that changes user-facing plugin code without updating feature docs
# and a changelog. Opt out with the skip-docs-impact label.
set -euo pipefail

cd "$(dirname "$0")/.."

base="${1:-}"
if [ -z "$base" ]; then
	echo "Usage: bin/check-docs-impact.sh <base-sha>" >&2
	exit 2
fi

if [ "${NO_DOCS_IMPACT:-}" = "1" ]; then
	echo "Docs impact check skipped (skip-docs-impact)."
	exit 0
fi

changed="$(git diff --name-only "${base}...HEAD")"
needs=0
ui=0
features_touched=0
changelog_touched=0
screenshots_touched=0

changelog_body() {
	awk '
		/^== Changelog ==/ { on = 1 }
		on && /^== / && !/^== Changelog ==/ { exit }
		on { print }
	'
}

screenshots_body() {
	awk '
		/^== Screenshots ==/ { on = 1 }
		on && /^== / && !/^== Screenshots ==/ { exit }
		on { print }
	'
}

normalize() {
	printf '%s\n' "$1" | sed '/^[[:space:]]*$/d'
}

while IFS= read -r path; do
	[ -z "$path" ] && continue
	case "$path" in
		docs/features/* | docs/faq.md)
			features_touched=1
			;;
		docs/changelog.md)
			changelog_touched=1
			;;
		.wordpress-org/*)
			screenshots_touched=1
			;;
		src/* | blocks/* | build/*)
			needs=1
			case "$path" in
				blocks/* | src/Admin/* | src/Blocks/*)
					ui=1
					;;
			esac
			;;
		*.php)
			case "$path" in
				tests/* | bin/* | uninstall.php)
					;;
				*)
					needs=1
					;;
			esac
			;;
	esac
done << EOF
$changed
EOF

old_log="$(git show "${base}:readme.txt" 2>/dev/null | changelog_body || true)"
new_log="$(git show "HEAD:readme.txt" 2>/dev/null | changelog_body || true)"
if [ "$(normalize "$old_log")" != "$(normalize "$new_log")" ]; then
	changelog_touched=1
fi

old_shots="$(git show "${base}:readme.txt" 2>/dev/null | screenshots_body || true)"
new_shots="$(git show "HEAD:readme.txt" 2>/dev/null | screenshots_body || true)"
if [ "$(normalize "$old_shots")" != "$(normalize "$new_shots")" ]; then
	screenshots_touched=1
fi

if [ "$needs" -eq 0 ]; then
	echo "No user-facing plugin paths changed."
	exit 0
fi

status=0
if [ "$features_touched" -eq 0 ]; then
	echo "User-facing code changed without updating docs/features or docs/faq.md." >&2
	status=1
fi
if [ "$changelog_touched" -eq 0 ]; then
	echo "User-facing code changed without updating docs/changelog.md or the readme.txt Changelog." >&2
	status=1
fi
if [ "$ui" -eq 1 ] && [ "$screenshots_touched" -eq 0 ]; then
	echo "UI paths changed without updating .wordpress-org screenshots or readme.txt Screenshots." >&2
	status=1
fi

if [ "$status" -ne 0 ]; then
	echo "Update feature docs and the changelog, or label the pull request skip-docs-impact." >&2
	echo "Changed files:" >&2
	echo "$changed" >&2
	exit 1
fi

echo "Feature docs and changelog were updated for the user-facing change."
