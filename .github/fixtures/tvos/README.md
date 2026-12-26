# tvOS smoke app

This app runs the showcase smoke runner (`example/showcase/src/smoke/SmokeApp.tsx`) on tvOS. CI and `scripts/smoke.sh` use it. It is not a workspace, because `react-native-tvos` replaces `react-native`.

From the repository root, with an Apple TV simulator:

```sh
yarn install && yarn prepare
bash scripts/smoke.sh rn tvos
```
