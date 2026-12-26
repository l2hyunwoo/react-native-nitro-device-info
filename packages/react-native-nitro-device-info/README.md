# react-native-nitro-device-info

Device information for React Native with Nitro Modules. Includes device, battery, network, display, and system APIs, React hooks, and a web fallback.

```sh
npm install react-native-nitro-device-info react-native-nitro-modules
```

Install iOS pods and rebuild your native app after installation. iOS needs CocoaPods; Swift Package Manager is [not supported in 1.x](https://l2hyunwoo.github.io/react-native-nitro-device-info/guide/getting-started#ios-configuration).
This package supports iOS 15.1+, tvOS 15.1+ (with `react-native-tvos`), and Android API 24+. Your React Native and Nitro versions may require newer platforms.

See the [project README](https://github.com/l2hyunwoo/react-native-nitro-device-info#readme) for usage and migration examples.
See the [API documentation](https://l2hyunwoo.github.io/react-native-nitro-device-info/api/) for method signatures and platform support. The installed package includes the same English docs in `docs/`.

For Play Integrity, App Attest, or DeviceCheck tokens, see the optional [react-native-nitro-device-integrity package](https://github.com/l2hyunwoo/react-native-nitro-device-integrity) for availability and setup. Token verification requires your backend.
