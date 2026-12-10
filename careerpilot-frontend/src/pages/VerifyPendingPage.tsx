import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MailCheck, ArrowRight } from 'lucide-react';
import { authService } from '../services/authService';
import { BrandLogo } from '../components/BrandLogo';

export const VerifyPendingPage: React.FC = () => {
  const location = useLocation();
  const email = (location.state as any)?.email ?? '';
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const resend = async () => {
    if (!email) {
      setErr('Enter your email to resend the verification link.');
      return;
    }
    try {
      setSending(true);
      setErr(null);
      await authService.resendVerification(email);
      setMsg('If an unverified account exists, a new verification email has been sent.');
      setCooldown(60);
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Could not resend the verification email.');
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
        <div className="w-12 h-12 rounded-full bg-blue-50 text-[#3B82F6] flex items-center justify-center mx-auto mb-3">
          <MailCheck className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-bold text-zinc-900">Verify your email</h1>
        <p className="text-xs text-zinc-500 mt-2">
          {email ? <>We sent a verification link to <span className="font-semibold text-zinc-700">{email}</span>.</> : 'Please check your inbox for the verification link.'}
        </p>
        <p className="text-[11px] text-zinc-400 mt-1">The link is valid for 1 hour.</p>

        {msg && <p className="mt-3 text-[11px] text-emerald-700">{msg}</p>}
        {err && <p className="mt-3 text-[11px] text-rose-600">{err}</p>}

        <div className="mt-5 space-y-2">
          <button
            onClick={resend}
            disabled={sending || cooldown > 0}
            className="w-full py-2 rounded-lg bg-[#3B82F6] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {cooldown > 0 ? `Resend available in ${cooldown}s` : sending ? 'Sending...' : 'Resend Verification Email'}
          </button>
          <Link to="/login" className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900">
            Back to Login <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};