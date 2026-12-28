# @nitro-device-info/react-native

Nitro v1 기반으로 React Native의 기기 정보를 읽습니다. 기기·배터리·네트워크·디스플레이·시스템 API, React hook, 웹 fallback, Expo config plugin을 제공합니다. `react-native-nitro-device-info`의 2.x prerelease이며 API는 같습니다. Android의 `model`과 `deviceId`는 [1.x와 다른 값](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/docs/docs/ko/guide/v2.md#android-model-values)을 반환합니다.

```sh
npm install @nitro-device-info/react-native@next \
  react-native-nitro-modules@1.0.0-nightly.145.g8bde43445887 \
  nitro-core@1.0.0-nightly.145.g8bde43445887
```

Nitro v1은 iOS를 Swift Package Manager로 빌드합니다. iOS deployment target을 16.0 이상으로 설정하고, CocoaPods를 쓰는 앱은 앱 디렉터리에서 `npx react-native spm add --deintegrate --yes`(이미 Swift Package Manager를 쓰면 `npx react-native spm update`)를 실행한 뒤 네이티브 앱을 다시 빌드하세요. tvOS 16.0 이상은 `react-native-tvos`와 [추가 설정](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/docs/docs/ko/guide/getting-started.md#tvos-configuration)을 사용하면 동작합니다. Android는 API 24 이상을 지원하며 React Native 0.88.0 이상이 필요합니다. Android에서 React Native 0.89를 쓰려면 [임시 Gradle 설정](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/docs/docs/ko/guide/v2.md#react-native-089-on-android) 하나가 필요합니다. Expo에서는 `app.json`의 `plugins`에 `"@nitro-device-info/react-native"`를 추가하고 prebuild를 실행하세요.

iOS에서 `isDeviceCompromised()`와 `verifyDeviceIntegrity()`의 URL 스킴 검사는 앱이 [`Info.plist`에 스킴 다섯 개를 선언](https://l2hyunwoo.github.io/react-native-nitro-device-info/next/ko/api/device-integrity#declare-the-url-schemes)하지 않으면 결과가 항상 "없음"입니다. 나머지 검사는 선언하지 않아도 실행됩니다.

버전 표, NitroUI 패키지, 1.x에서 옮기는 방법은 [2.x 안내](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/docs/docs/ko/guide/v2.md)를 참고하세요. 메서드 시그니처와 플랫폼 지원 범위는 [API 문서](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/api/)에서 확인할 수 있습니다.
