import { startPolling } from '../hooks/utils';

describe('startPolling', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('reads now and on every interval until cleanup', () => {
    const read = jest.fn();
    const stop = startPolling(read, 1000);
    jest.advanceTimersByTime(3000);
    expect(read).toHaveBeenCalledTimes(4);
    stop();
    jest.advanceTimersByTime(3000);
    expect(read).toHaveBeenCalledTimes(4);
  });

  it('stops instead of throwing from the timer when a later read throws', () => {
    const read = jest.fn().mockImplementationOnce(() => {}).mockImplementation(() => {
      throw new Error('no context');
    });
    startPolling(read, 1000);
    expect(() => jest.advanceTimersByTime(5000)).not.toThrow();
    expect(read).toHaveBeenCalledTimes(2);
    expect(console.error).toHaveBeenCalledTimes(1);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('never starts the timer when the first read throws', () => {
    const read = jest.fn(() => {
      throw new Error('no context');
    });
    expect(() => startPolling(read, 1000)).not.toThrow();
    expect(jest.getTimerCount()).toBe(0);
  });
});
