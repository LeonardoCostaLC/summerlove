import { useEffect, useRef, useState } from 'react';

interface TurnstileApi {
  render: (container: HTMLElement, options: {
    sitekey: string;
    callback: (token: string) => void;
    'expired-callback': () => void;
    'error-callback': () => void;
    theme: 'light';
  }) => string;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window { turnstile?: TurnstileApi }
}

const SCRIPT_ID = 'summerlove-turnstile-script';

export function TurnstileWidget({ siteKey, onToken }: { siteKey: string; onToken: (token: string | null) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!siteKey || !container.current) return;
    let widgetId: string | null = null;
    let active = true;
    const render = () => {
      if (!active || !container.current || !window.turnstile || widgetId) return;
      widgetId = window.turnstile.render(container.current, {
        sitekey: siteKey,
        theme: 'light',
        callback: token => { setError(false); onToken(token); },
        'expired-callback': () => onToken(null),
        'error-callback': () => { onToken(null); setError(true); },
      });
    };

    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = SCRIPT_ID;
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    if (script.dataset.failed === 'true') {
      setError(true);
      return () => { active = false; };
    }
    script.addEventListener('load', render);
    script.addEventListener('error', () => { if (script) script.dataset.failed = 'true'; setError(true); }, { once: true });
    render();
    return () => {
      active = false;
      script?.removeEventListener('load', render);
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [siteKey, onToken, retryKey]);

  function retry() {
    const script = document.getElementById(SCRIPT_ID);
    if (script?.dataset.failed === 'true') script.remove();
    setError(false);
    onToken(null);
    setRetryKey(value => value + 1);
  }

  if (!siteKey) return <div className="checkout-captcha"><p role="status">A verificação de segurança ainda não está configurada.</p></div>;
  return <div className="checkout-captcha">
    <div ref={container} role="group" aria-label="Verificação de segurança" />
    {error && <div role="alert"><p>Não foi possível carregar a verificação.</p><button type="button" onClick={retry}>Tentar carregar novamente</button></div>}
  </div>;
}
