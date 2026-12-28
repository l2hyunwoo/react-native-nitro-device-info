---
description: "How a call from JavaScript reaches Swift and Kotlin through Nitro Modules, and what synchronous access costs."
---

# Why Nitro Module?

With [Nitro Modules](https://nitro.margelo.com/), JavaScript can call Swift and Kotlin code directly and get the result back from the same call. That is why you can read the model or battery level during a render, without a Promise or a loading state.

Nitro uses JSI (JavaScript Interface), the layer of React Native that lets JavaScript hold and call native objects. `DeviceInfoModule` is one of these objects, which Nitro calls a HybridObject.

## How a call reaches native code

1. `DeviceInfo.nitro.ts` declares the properties, methods, and return types.
2. Nitrogen, the code generator of Nitro, creates the C++, Swift, and Kotlin bindings from it.
3. `DeviceInfoModule` creates its native object the first time you use it.
4. When you read a property or call a method, the bindings run the Swift or Kotlin code.

Some values are cached by the native code, and others are read from the operating system on each call.

```typescript
import { DeviceInfoModule } from 'react-native-nitro-device-info';

const model = DeviceInfoModule.model; // Synchronous property.
const battery = DeviceInfoModule.getBatteryLevel(); // Synchronous method.

async function readIpAddress() {
  return await DeviceInfoModule.getIpAddress(); // Promise-based method.
}
```

## Synchronous access and its limits

Use synchronous properties and methods for values that a component reads once, such as the model or app version.

They run on the thread that calls them, so that thread waits for the result. Some of them query the operating system or fill a cache, and a call can take longer than one millisecond.

A name does not tell you whether a call is synchronous, and other device-info libraries can differ. The [API Reference](/api/) shows whether each one is a property, a synchronous method, or a method that returns a Promise.

## React hooks listen to native events

The hooks get native events when a value changes and stop listening when the component unmounts. They do not poll.

The library watches the system only while something is listening. When the last listener is removed, it stops. The [React Hooks Guide](/guide/react-hooks) shows what updates each hook.

## Migration uses a separate entry point

From the package root, you read properties such as `DeviceInfoModule.model`. From `/compat`, you call functions such as `DeviceInfo.getModel()`.

`/compat` matches `react-native-device-info` 15.x. Some of its methods return fallback values, and some behave differently on a platform. Read the [Migration Guide](/api/migration) before you replace imports.

## Measure in your app

These docs give no latency numbers and no speed comparison with other libraries, so measure the calls that your app makes. The [benchmark app](https://github.com/l2hyunwoo/react-native-nitro-device-info/tree/main/example/benchmark) in the repository is a starting point.

Write down the device, OS, library versions, build mode, and whether the values were already cached. Measure the effect on rendering as well as the time of each call.

## Next steps

- [Getting Started](/guide/getting-started): install the library and set up the native projects
- [Quick Start](/guide/quick-start): properties, methods, and use in React
- [API Reference](/api/): signatures and platform differences
