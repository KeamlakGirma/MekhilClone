export function isProviderConfigured(cfg) {
  return Boolean(cfg.clientId)
}

export function buildAuthorizeUrl(cfg) {
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: 'code',
    scope: cfg.scope,
    state: crypto.randomUUID(), // CSRF protection in real flow
  })
  return `${cfg.authorizeUrl}?${params.toString()}`
}