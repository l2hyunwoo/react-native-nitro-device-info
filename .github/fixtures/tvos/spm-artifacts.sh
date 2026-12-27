#!/usr/bin/env bash
# Puts the prebuilt tvOS files of react-native-tvos where `react-native spm` looks for them.
# That command downloads from the Maven group of React Native, which does not have the tvOS files.
set -euo pipefail

cd "$(dirname "$0")"
version=$(node -p 'require("react-native/package.json").version')
react_native_version=${version%%-*}
maven=https://repo1.maven.org/maven2
downloads=$(mktemp -d)
trap 'rm -rf "$downloads"' EXIT

for flavor in debug release; do
  slot=$HOME/Library/Caches/ReactNative/spm-artifacts/$version/$flavor
  [[ -f $slot/artifacts.json && -d $slot/React.xcframework/tvos-arm64 ]] && continue
  fetch() { curl -sSfL --retry 3 -o "$downloads/$3" "$maven/$1/react-native-artifacts/$2/react-native-artifacts-$2-$3"; }
  fetch io/github/react-native-tvos "$version" "reactnative-core-$flavor.tar.gz"
  fetch io/github/react-native-tvos "$version" "reactnative-headers-$flavor.tar.gz"
  fetch com/facebook/react "$react_native_version" "reactnative-dependencies-$flavor.tar.gz"
  node node_modules/react-native/scripts/spm/download-spm-artifacts.js --version "$version" --flavor "$flavor" \
    --core-tarball "$downloads/reactnative-core-$flavor.tar.gz" \
    --headers-tarball "$downloads/reactnative-headers-$flavor.tar.gz" \
    --deps-tarball "$downloads/reactnative-dependencies-$flavor.tar.gz"
done
