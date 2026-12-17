// Central place for OAuth provider details.
// When you go live, fill in the real client IDs / redirect URIs here
// and nothing else in the app needs to change.

export const AUTH_PROVIDERS = {
  google: {
    id: 'google',
    label: 'Google',
    // OAuth 2.0 / OIDC authorize endpoint
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
    redirectUri: `${window.location.origin}/auth/callback/google`,
    scope: 'openid email profile',
    // where the provider sends the user back to after consent
    successRedirect: '/home',
  },
  facebook: {
    id: 'facebook',
    label: 'Facebook',
    authorizeUrl: 'https://www.facebook.com/v19.0/dialog/oauth',
    clientId: import.meta.env.VITE_FACEBOOK_APP_ID || '',
    redirectUri: `${window.location.origin}/auth/callback/facebook`,
    scope: 'email public_profile',
    successRedirect: '/home',
  },
  linkedin: {
    id: 'linkedin',
    label: 'LinkedIn',
    authorizeUrl: 'https://www.linkedin.com/oauth/v2/authorization',
    clientId: import.meta.env.VITE_LINKEDIN_CLIENT_ID || '',
    redirectUri: `${window.location.origin}/auth/callback/linkedin`,
    scope: 'r_liteprofile r_emailaddress',
    successRedirect: '/home',
  },
  apple: {
    id: 'apple',
    label: 'Apple',
    authorizeUrl: 'https://appleid.apple.com/auth/authorize',
    clientId: import.meta.env.VITE_APPLE_CLIENT_ID || '',
    redirectUri: `${window.location.origin}/auth/callback/apple`,
    scope: 'name email',
    successRedirect: '/home',
  },
}