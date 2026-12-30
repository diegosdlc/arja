#!/usr/bin/env bash
# One-time import used to materialize the pinned source in this repository.
set -euo pipefail
cd "$(dirname "$0")/.."
dest=apps/atlas/vendor/azgaar
[[ ! -e "$dest" ]] || { echo "Azgaar ya está importado; no se sobrescribe." >&2; exit 1; }
ref=27f484f36a7570ca3698c0758f9a751acc0db92d
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
if [[ -n "${AZGAAR_ARCHIVE:-}" ]]; then cp "$AZGAAR_ARCHIVE" "$tmp/upstream.tar.gz"; else curl --retry 3 -fLsS "https://codeload.github.com/Azgaar/Fantasy-Map-Generator/tar.gz/$ref" -o "$tmp/upstream.tar.gz"; fi
echo "244506eda9414d172fb81fd5c963e5ea8cf8f13873d2f8819b2fe8e6278c0ef6  $tmp/upstream.tar.gz" | sha256sum --check
mkdir -p "$tmp/azgaar"
tar -xzf "$tmp/upstream.tar.gz" -C "$tmp/azgaar" --strip-components=1
# Keep the verified MCP vendor layout, not upstream repository automation.
rm -rf "$tmp/azgaar"/{.git,.github,.docker,.claude,.serena,AGENTS.md,CLAUDE.md,tests}
latest="$(find "$tmp/azgaar/docs/updates" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort -V | tail -1)"
find "$tmp/azgaar/docs/updates" -mindepth 1 -maxdepth 1 ! -name "$latest" -exec rm -rf {} +
(cd apps/atlas/bootstrap && sha256sum --check overlay.sha256)
tar -xzf apps/atlas/bootstrap/overlay.tar.gz -C "$tmp/azgaar"
mkdir -p "$(dirname "$dest")"
mv "$tmp/azgaar" "$dest"
echo "Código importado en $dest. Después de guardar ese directorio en Git no se necesita descargar Azgaar."
