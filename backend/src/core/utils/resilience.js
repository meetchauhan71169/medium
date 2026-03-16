const circuitState = new Map();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const withTimeout = async (promiseFactory, timeoutMs, timeoutMessage) => {
  let timeoutId;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(timeoutMessage || `Operation timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promiseFactory(), timeoutPromise]);
  } finally {
    clearTimeout(timeoutId);
  }
};

export const withRetry = async (fn, options = {}) => {
  const {
    retries = 3,
    delayMs = 200,
    backoffFactor = 2,
    shouldRetry = () => true,
  } = options;

  let attempt = 0;
  let currentDelayMs = delayMs;

  while (attempt <= retries) {
    try {
      return await fn(attempt);
    } catch (error) {
      if (attempt >= retries || !shouldRetry(error, attempt)) {
        throw error;
      }

      await wait(currentDelayMs);
      currentDelayMs *= backoffFactor;
      attempt += 1;
    }
  }
};

export const withCircuitBreaker = async (
  breakerName,
  fn,
  options = {},
) => {
  const {
    failureThreshold = 5,
    resetTimeoutMs = 30000,
  } = options;

  const state = circuitState.get(breakerName) || {
    failures: 0,
    state: "closed",
    nextTryAt: 0,
  };

  if (state.state === "open" && Date.now() < state.nextTryAt) {
    throw new Error(`Circuit '${breakerName}' is open`);
  }

  if (state.state === "open" && Date.now() >= state.nextTryAt) {
    state.state = "half-open";
  }

  try {
    const result = await fn();
    state.failures = 0;
    state.state = "closed";
    circuitState.set(breakerName, state);
    return result;
  } catch (error) {
    state.failures += 1;

    if (state.failures >= failureThreshold) {
      state.state = "open";
      state.nextTryAt = Date.now() + resetTimeoutMs;
    }

    circuitState.set(breakerName, state);
    throw error;
  }
};
