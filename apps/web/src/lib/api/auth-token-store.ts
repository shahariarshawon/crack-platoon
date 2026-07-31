let accessTokenInMemory: string | null = null;

export const tokenStore = {
  getToken: (): string | null => accessTokenInMemory,
  setToken: (token: string | null): void => {
    accessTokenInMemory = token;
  },
  clearToken: (): void => {
    accessTokenInMemory = null;
  },
};
