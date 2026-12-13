#!/usr/bin/env bash
# Sandbox setup: Hugo, Go, pnpm and project dependencies.
# Safe to re-run: every step is skipped when its result already exists.
# Run from anywhere inside the repo. Do not run build.sh or `hugo mod get`
# (go.dev and proxy.golang.org are blocked in the sandbox).
set -euo pipefail

# Go comes from conda-forge because go.dev is blocked. This is the build available in the
# sandbox. It is newer than GO_VERSION in build.sh, which is fine because
# exampleSite/go.mod only requires go 1.25.
GO_PKG="go-1.27.5-nocgo_h5bca530_0"

REPO=$(git rev-parse --show-toplevel)
cd "$REPO"
export PATH=~/bin:~/goroot/bin:$PATH GOROOT=~/goroot GOPROXY=direct

# Hugo, version pinned by build.sh
WANT=$(grep -m1 HUGO_VERSION ./build.sh | grep -oP '[\d.]+')
HAVE=$(hugo version 2>/dev/null | grep -oP 'v\K[\d.]+' || true)
if [ "$HAVE" != "$WANT" ]; then
  mkdir -p ~/bin
  curl -fsSL "https://github.com/gohugoio/hugo/releases/download/v${WANT}/hugo_extended_${WANT}_linux-amd64.tar.gz" | tar xz -C ~/bin hugo
fi

# Go
if ! go version >/dev/null 2>&1; then
  pip install zstandard --break-system-packages -q
  rm -rf /tmp/gopkg /tmp/gox
  mkdir -p /tmp/gopkg
  (cd /tmp && curl -fsSLO "https://conda.anaconda.org/conda-forge/linux-64/${GO_PKG}.conda")
  (cd /tmp/gopkg && unzip -oq "../${GO_PKG}.conda")
  GO_PKG="$GO_PKG" python3 - <<'PY'
import os, tarfile, zstandard
src = f"/tmp/gopkg/pkg-{os.environ['GO_PKG']}.tar.zst"
with open(src, "rb") as f:
    stream = zstandard.ZstdDecompressor().stream_reader(f)
    tarfile.open(fileobj=stream, mode="r|").extractall("/tmp/gox")
PY
  rm -rf ~/goroot
  mv /tmp/gox/go ~/goroot
fi

# pnpm and dependencies
corepack enable --install-directory ~/bin
pnpm install --frozen-lockfile --ignore-scripts

# Verify
for tool in hugo go pnpm; do
  command -v "$tool" >/dev/null || { echo "setup failed: $tool not found" >&2; exit 1; }
done
[ "$(hugo version | grep -oP 'v\K[\d.]+')" = "$WANT" ] || { echo "setup failed: hugo is not v${WANT}" >&2; exit 1; }
echo "setup ok: hugo v${WANT}, $(go version | cut -d' ' -f3), pnpm $(pnpm --version)"
