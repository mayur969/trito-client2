export type AuthenticateScreenParams = {
  authenticateState: 'otpVerify' | 'passwordVerify' | 'accountExists';
  signedUpMethod?: string;
};

export const ROUTES = {
  TABS: '/(tabs)',
  SIGN_IN: '/signIn',
  AUTHENTICATE: '/authenticate',
} as const; 