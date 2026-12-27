// Visiting this page never redeems the email. Keep the fragment in memory only,
// separate from page markup and from the URL fetched by the site host.
(() => {
  'use strict';
  const args = new URLSearchParams(location.hash.slice(1));
  try {
    history.replaceState(null, '', location.pathname);
  } catch {
    return;
  }
  // The site publishes this script independently under each route. Each accepts its own mail only.
  const signup = location.pathname === '/signup/';
  if (window.top !== window || location.origin !== 'https://qirshapp.com' ||
      (!signup && location.pathname !== '/reset/') || location.search || Array.from(args).length !== 2) return;
  const proof = args.get(signup ? 's' : 'r');
  const app = args.get('to');
  // These are the two registered callbacks from app.json, including the separate Play scheme.
  // The page never accepts a destination URL, auth service or flow type from the email.
  if (!proof || !/^pkce_[0-9a-f]{56}$/.test(proof) ||
      (app !== 'qirsh://auth-callback' && app !== 'qirshplay://auth-callback')) return;
  const confirm = document.getElementById('confirm');
  const ready = document.getElementById('ready');
  document.getElementById('expired').hidden = true;
  ready.hidden = false;
  confirm.hidden = false;
  confirm.disabled = false;
  confirm.addEventListener('click', event => {
    if (!event.isTrusted || confirm.disabled) return;
    confirm.disabled = true;
    const verify = new URL('https://mwcintjelzbvpmbyybcw.supabase.co/auth/v1/verify');
    verify.searchParams.set('token', proof);
    verify.searchParams.set('type', signup ? 'signup' : 'recovery');
    verify.searchParams.set('redirect_to', app);
    ready.hidden = true;
    document.getElementById('opening').hidden = false;
    location.replace(verify.href);
  });
})();
