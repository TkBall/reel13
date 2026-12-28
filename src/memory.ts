/** What this browser remembers between visits, or nothing at all if it would rather not. */
export const memory = (() => { try { return localStorage; } catch { return null; } })();
