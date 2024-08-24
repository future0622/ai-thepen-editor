const ATOM = "atom:";
const SELECTOR = "selector:";

export const RECOIL_ATOM_KEYS = {
  ACCESS_TOKEN: `${ATOM}access-token`,
  CURRENT_USER: `${ATOM}current-user`,
  SUBMITTING: `${ATOM}submitting`,
} as const;

export const RECOIL_SELECTOR_KEYS = {
  CATEGORY: `${SELECTOR}category`,
} as const;
