import { useEffect, useState } from 'react';

/**
 * State that follows a native event.
 *
 * `initial` is rendered first because native getters are not read during render.
 * The arguments are read once on mount, so they must not depend on props or state.
 *
 * @param initial Value for the first render
 * @param read Reads the current value
 * @param subscribe Adds a native listener and returns its unsubscribe function
 */
export function useNativeEvent<T>(
  initial: T,
  read: () => T,
  subscribe: (onChange: (value: T) => void) => () => void
): T {
  const [value, setValue] = useState(initial);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    // An error thrown from an effect unmounts the app, for example when a NitroUI
    // app on Android has no application context.
    try {
      // Subscribe before reading so a change in between is not lost.
      unsubscribe = subscribe(setValue);
      setValue(read());
    } catch (error) {
      console.error(error);
    }
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return value;
}
