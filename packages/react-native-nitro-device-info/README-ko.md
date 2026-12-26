# react-native-nitro-device-info

Nitro Modules로 React Native의 기기 정보를 읽습니다. 기기·배터리·네트워크·디스플레이·시스템 API, React hook, 웹 fallback을 제공합니다.

```sh
npm install react-native-nitro-device-info react-native-nitro-modules
```

설치 후 iOS Pod를 설치하고 네이티브 앱을 다시 빌드하세요. iOS에는 CocoaPods가 필요하며, 1.x는 [Swift Package Manager를 지원하지 않습니다](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/guide/getting-started#ios-configuration). 이 패키지는 iOS 15.1 이상, tvOS 15.1 이상(`react-native-tvos` 필요), Android API 24 이상을 지원합니다. React Native와 Nitro 버전은 더 높은 최소 플랫폼 버전을 요구할 수 있습니다.

사용법과 마이그레이션 예제는 [프로젝트 README](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/README-ko.md)를 참고하세요. 메서드 시그니처와 플랫폼 지원 범위는 [API 문서](https://l2hyunwoo.github.io/react-native-nitro-device-info/ko/api/)에서 확인할 수 있습니다. 설치한 패키지의 `docs/`에는 영어 문서가 들어 있습니다.

Play Integrity·App Attest·DeviceCheck 토큰이 필요하면 선택 패키지 [react-native-nitro-device-integrity](https://github.com/l2hyunwoo/react-native-nitro-device-integrity/blob/main/README-ko.md)의 배포 상태와 설정을 확인하세요. 토큰 검증에는 백엔드가 필요합니다.
