const userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID;
const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID;

export const cognitoDomain =
  import.meta.env.VITE_COGNITO_DOMAIN;

export const cognitoConfig = {
  authority: `https://cognito-idp.ap-south-1.amazonaws.com/${userPoolId}`,
  client_id: clientId,
  redirect_uri: `${window.location.origin}/`,
  response_type: "code",
  scope: "openid email profile",
  automaticSilentRenew: true,

  onSigninCallback: () => {
    window.history.replaceState(
      {},
      document.title,
      window.location.pathname
    );
  },
};