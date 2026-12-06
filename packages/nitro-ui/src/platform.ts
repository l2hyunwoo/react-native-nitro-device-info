import { Platform } from 'nitro-ui-core';

/** The only place that reads the host platform. */
export const OS: 'ios' | 'android' = Platform.OS;
