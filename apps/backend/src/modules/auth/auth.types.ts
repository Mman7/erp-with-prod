export type SafeUser = {
  id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

export type AuthResult = {
  user: SafeUser;
  token: string;
};
