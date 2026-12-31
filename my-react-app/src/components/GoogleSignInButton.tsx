import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface GoogleSignInButtonProps {
  onError: (message: string) => void;
  disabled?: boolean;
  mode?: 'signin' | 'signup';
}

const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({ onError, disabled = false, mode = 'signin' }) => {
  const navigate = useNavigate();
  const { googleLogin } = useAuth();
  const buttonRef = useRef<HTMLDivElement>(null);
  const [configured] = useState(Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    let active = true;
    let script: HTMLScriptElement | null = null;
    const renderButton = () => {
      if (!active || !buttonRef.current || !window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          if (!credential) {
            onError('Google sign-in did not return a credential. Please try again.');
            return;
          }
          setBusy(true);
          onError('');
          try {
            await googleLogin(credential);
            navigate('/');
          } catch (err: any) {
            onError(err.response?.data?.message || 'Google sign-in failed. Please try again.');
          } finally {
            setBusy(false);
          }
        },
      });
      buttonRef.current.replaceChildren();
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: mode === 'signup' ? 'signup_with' : 'signin_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: Math.min(400, Math.max(240, buttonRef.current.clientWidth)),
      });
    };

    if (window.google?.accounts?.id) {
      renderButton();
    } else {
      script = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_SCRIPT_URL}"]`);
      if (!script) {
        script = document.createElement('script');
        script.src = GOOGLE_SCRIPT_URL;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', renderButton);
      script.addEventListener('error', () => onError('Google sign-in could not load. Check your connection and try again.'));
    }

    return () => {
      active = false;
      script?.removeEventListener('load', renderButton);
    };
  }, [googleLogin, mode, navigate, onError]);

  if (!configured) {
    return (
      <div className="google-signin-unavailable">
        <button type="button" className="google-unavailable-btn">
          <span aria-hidden="true">G</span> Continue with Google
        </button>
        {/* <p>Add <code>VITE_GOOGLE_CLIENT_ID</code> to the frontend environment to enable Google sign-in.</p> */}
      </div>
    );
  }

  return (
    <div className={`google-signin-control ${busy || disabled ? 'is-disabled' : ''}`} aria-busy={busy}>
      <div ref={buttonRef} className="google-signin-mount" />
      {busy && <span className="google-signin-loading">Signing you in…</span>}
    </div>
  );
};

export default GoogleSignInButton;
