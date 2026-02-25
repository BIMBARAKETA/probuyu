const noop = () => {};
// Disable noisy runtime logs globally; keep warn/error for diagnostics.
(console as any).log = noop;
(console as any).info = noop;
(console as any).debug = noop;
(console as any).group = noop;
(console as any).groupEnd = noop;
(console as any).groupCollapsed = noop;

