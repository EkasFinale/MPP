/* Storage stays local to each planner. Keep the legacy value for older links. */
const Planner = {
  read(key, legacyKey) {
    const current = localStorage.getItem(key);
    if (current !== null || !legacyKey) return current;
    const legacy = localStorage.getItem(legacyKey);
    if (legacy !== null) {
      try { localStorage.setItem(key, legacy); } catch {}
    }
    return legacy;
  },
  write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};
