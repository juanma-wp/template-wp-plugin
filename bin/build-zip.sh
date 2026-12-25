#!/usr/bin/env bash
# Build a WordPress.org-style zip using .distignore.
set -euo pipefail

cd "$(dirname "$0")/.."

slug="${1:-}"
if [ -z "$slug" ]; then
	main_file="$(grep -l -E '^[[:space:]]*\*?[[:space:]]*Plugin Name:' ./*.php | head -n 1)"
	slug="$(basename "$main_file" .php)"
fi

if [ ! -d build ]; then
	echo "Compiled block assets are missing. Run npm run build first." >&2
	exit 1
fi

stage="build-zip/${slug}"
rm -rf build-zip
mkdir -p "$stage"

python3 - "$stage" << 'PY'
import os
import shutil
import subprocess
import sys

dest = sys.argv[1]
patterns = []
with open(".distignore", encoding="utf-8") as handle:
    for line in handle:
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        patterns.append(line)

def ignored(path):
    if path == "build-zip" or path.startswith("build-zip/"):
        return True
    for raw in patterns:
        anchored = raw.startswith("/")
        pat = raw[1:] if anchored else raw
        if pat.endswith("/"):
            pat = pat[:-1]
        if anchored:
            if path == pat or path.startswith(pat + "/"):
                return True
            continue
        parts = path.split("/")
        for index in range(len(parts)):
            sub = "/".join(parts[index:])
            name = parts[index]
            if sub == pat or sub.startswith(pat + "/") or name == pat:
                return True
    return False

listed = subprocess.check_output(["git", "ls-files", "-z"])
extra = []
if os.path.isdir("build"):
    for root, _dirs, files in os.walk("build"):
        for name in files:
            extra.append(os.path.join(root, name).replace("\\", "/"))

seen = set()
for raw in list(listed.split(b"\0")):
    if raw:
        seen.add(raw.decode())
for path in extra:
    seen.add(path)

for path in sorted(seen):
    if ignored(path):
        continue
    if not os.path.isfile(path):
        continue
    target = os.path.join(dest, path)
    parent = os.path.dirname(target)
    if parent:
        os.makedirs(parent, exist_ok=True)
    shutil.copy2(path, target)
PY

(
	cd build-zip
	zip -qr "../${slug}.zip" "$slug"
)

echo "Built ${slug}.zip"
