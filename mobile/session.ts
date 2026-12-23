export type SessionUser = {
  id: number;
  name: string;
  username: string;
  balance: number;
};

// Filled in after login or sign up, cleared on logout.
export const session: { token: string; user: SessionUser | null } = {
  token: '',
  user: null,
};