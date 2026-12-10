import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { authService } from '../services/authService';
import { BrandLogo } from '../components/BrandLogo';

type State = 'loading' | 'success' | 'expired' | 'invalid';

export const VerifyEmailPage: React.FC = () => {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [state, setState] = useState<State>('loading');
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const attemptedTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (!token) {
      setState('invalid');
      return;
    }
    if (attemptedTokenRef.current === token) {
      return;
    }
    attemptedTokenRef.current = token;

    authService
      .verifyEmail(token)
      .then(() => setState('success'))
      .catch((e: any) => {
        const m = e?.response?.data?.message || '';
        setState((prev) => {
          if (prev === 'success') return 'success';
          return m.includes('VERIFICATION_TOKEN_EXPIRED') ? 'expired' : 'invalid';
        });
      });
  }, [token]);

  const resend = async () => {
    if (!email) return;
    try {
      setSending(true);
      setResendMsg(null);
      await authService.resendVerification(email);
      setResendMsg('If an unverified account exists, a new verification email has been sent.');
    } catch (e: any) {
      setResendMsg(e?.response?.data?.message || 'Could not resend.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl border border-zinc-200 shadow-2xs p-8 text-center">
        <div className="flex justify-center mb-4">
          <BrandLogo size="lg" showTagline={false} />
        </div>

        {state === 'loading' && (
          <>
            <Loader2 className="w-8 h-8 text-[#3B82F6] mx-auto mb-3 animate-spin" />
            <h1 className="text-lg font-bold text-zinc-900">Verifying your email...</h1>
          </>
        )}

        {state === 'success' && (
          <>
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
            <h1 className="text-lg font-bold text-zinc-900">Email verified</h1>
            <p className="text-xs text-zinc-500 mt-2">Your account is now active. You can log in.</p>
            <Link to="/login" className="mt-5 inline-block w-full py-2 rounded-lg bg-[#3B82F6] hover:bg-[#1D4ED8] text-white text-xs font-semibold">
              Go to Login
            </Link>
          </>
        )}

        {(state === 'expired' || state === 'invalid') && (
          <>
            <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h1 className="text-lg font-bold text-zinc-900">{state === 'expired' ? 'Verification link expired' : 'Invalid verification link'}</h1>
            <p className="text-xs text-zinc-500 mt-2">
              {state === 'expired' ? 'This link has expired. Resend a new verification email below.' : 'This link is invalid or has already been used.'}
            </p>

            <div className="mt-4 text-left">
              <label className="text-[11px] font-semibold text-zinc-600 mb-1 block">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={resend}
                disabled={sending || !email}
                className="mt-2 w-full py-2 rounded-lg bg-[#3B82F6] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {sending ? 'Sending...' : 'Resend Verification Email'}
              </button>
              {resendMsg && <p className="mt-2 text-[11px] text-emerald-700">{resendMsg}</p>}
            </div>

            <Link to="/login" className="mt-4 inline-block text-xs text-zinc-500 hover:text-zinc-900">Back to Login</Link>
          </>
        )}
      </div>
    </div>
  );
};