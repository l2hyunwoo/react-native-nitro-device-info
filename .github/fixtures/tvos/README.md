# tvOS smoke app

This app runs the showcase smoke runner (`example/showcase/src/smoke/SmokeApp.tsx`) on tvOS. CI and `scripts/smoke.sh` use it. It is not a workspace, because `react-native-tvos` replaces `react-native`.

From the repository root, with the UDID of an existing Apple TV simulator (`xcrun simctl list devices available`):

```sh
yarn install && yarn prepare
SMOKE_TVOS_UDID='<simulator-udid>' bash scripts/smoke.sh rn tvos
```
