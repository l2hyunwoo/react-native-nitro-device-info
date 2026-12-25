import { useEffect, useState } from 'react';
import { quietly } from '../deprecations';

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
    // Subscribe before reading so a change in between is not lost.
    const unsubscribe = subscribe(setValue);
    setValue(quietly(read));
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return value;
}
