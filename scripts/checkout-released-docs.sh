#!/usr/bin/env bash
# Checks out the docs of the version that npm serves under a dist-tag.
#
# Usage: scripts/checkout-released-docs.sh <package> <dist-tag> <git tag prefix> <site folder> <target folder> [version]
#
# The source is the branch docs/v<version> when it exists, and the release tag otherwise.
# The branch holds docs fixes made after the release, so it may change only the site folder.
# With [version], waits until npm serves that version under the dist-tag.
# Needs a clone with all branches and tags.
set -euo pipefail

package=$1 dist_tag=$2 tag_prefix=$3 site=$4 target=$5 expected=${6:-}

attempts=${ATTEMPTS:-40}
for ((attempt = 1; ; attempt++)); do
  version=$(npm view "$package" "dist-tags.$dist_tag" --prefer-online || true)
  if [[ -n "$version" && "$version" == "${expected:-$version}" ]]; then break; fi
  if ((attempt >= attempts)); then
    echo "npm serves $package@$dist_tag as ${version:-nothing}, expected ${expected:-a version}." >&2
    exit 1
  fi
  sleep 15
done

tag="refs/tags/$tag_prefix$version"
branch="refs/remotes/origin/docs/v$version"
git rev-parse --quiet --verify "$tag^{commit}" >/dev/null || {
  echo "$package@$version is on npm, but the tag $tag_prefix$version does not exist." >&2
  exit 1
}

source=$tag
if git rev-parse --quiet --verify "$branch^{commit}" >/dev/null; then
  source=$branch
  git merge-base --is-ancestor "$tag" "$branch" || {
    echo "docs/v$version must start from the tag $tag_prefix$version." >&2
    exit 1
  }
  other=$(git diff --name-only "$tag" "$branch" -- . ":(exclude)$site")
  if [[ -n "$other" ]]; then
    printf 'docs/v%s may change only %s/, but it also changes:\n%s\n' "$version" "$site" "$other" >&2
    exit 1
  fi
fi
git cat-file -e "$source:$site/.vitepress/site.mts" 2>/dev/null || {
  echo "$source has no VitePress site in $site/. Add it on the branch docs/v$version." >&2
  exit 1
}

git worktree add --quiet --detach "$target" "$source"
echo "$target: $package@$version from ${source#refs/} ($(git rev-parse --short "$source"))"
