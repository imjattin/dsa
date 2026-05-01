#!/usr/bin/env bash
# scripts/setup-docs.sh
#
# Populate `docs/` with symlinks to the actual curriculum content at the
# repository root. mkdocs ≥1.6 requires `docs_dir` to be a child directory
# of the config file (not the parent), so we keep the original repository
# layout (which is itself pedagogical) and link it into `docs/` for the build.
#
# Run this once after a fresh clone (or whenever symlinks have been lost,
# e.g., on Windows without symlink support enabled).

set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p docs

# Module directories
for d in 0[0-9]_* 10_*; do
  ln -sfn "../$d" "docs/$d"
done

# Auxiliary directories
ln -sfn ../language_guides docs/language_guides
ln -sfn ../stylesheets     docs/stylesheets
ln -sfn ../javascripts     docs/javascripts

# Top-level markdown files included in the site
for f in README.md INDEX.md STYLE.md MASTER_DERIVATIONS.md; do
  ln -sfn "../$f" "docs/$f"
done

echo "✔ docs/ populated. Run \`mkdocs serve\` to preview locally."
