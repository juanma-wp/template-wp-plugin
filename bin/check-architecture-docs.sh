#!/usr/bin/env bash
# Fail a PR that changes structure or sensitive paths without updating
# docs/ARCHITECTURE.md or adding an ADR. Opt out with the skip-architecture-docs label.
#
# This check fails instead of warning because agent-authored pull requests
# otherwise skip the living architecture map.
set -euo pipefail

cd "$(dirname "$0")/.."

base="${1:-}"
if [ -z "$base" ]; then
	echo "Usage: bin/check-architecture-docs.sh <base-sha>" >&2
	exit 2
fi

if [ "${NO_ARCHITECTURE_DOCS:-}" = "1" ]; then
	echo "Architecture docs check skipped (skip-architecture-docs)."
	exit 0
fi

changed="$(git diff --name-only "${base}...HEAD")"
needs=0
docs_touched=0

while IFS= read -r path; do
	[ -z "$path" ] && continue
	case "$path" in
		docs/ARCHITECTURE.md | docs/decisions/*)
			docs_touched=1
			;;
		src/* | blocks/* | uninstall.php | plugin-slug.php | *.php)
			case "$path" in
				tests/* | bin/*)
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

if [ "$needs" -eq 0 ]; then
	echo "No structure or sensitive plugin paths changed."
	exit 0
fi

if [ "$docs_touched" -eq 1 ]; then
	echo "Architecture docs or an ADR were updated."
	exit 0
fi

echo "Structure or sensitive paths changed without updating docs/ARCHITECTURE.md or adding an ADR." >&2
echo "Update the architecture map, add an ADR, or label the pull request skip-architecture-docs." >&2
echo "Changed files:" >&2
echo "$changed" >&2
exit 1
