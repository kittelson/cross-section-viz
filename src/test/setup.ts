import '@testing-library/jest-dom/vitest';

// jsdom has no ResizeObserver; Radix components measure themselves with it.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

beforeEach(() => {
  sessionStorage.clear();
});
