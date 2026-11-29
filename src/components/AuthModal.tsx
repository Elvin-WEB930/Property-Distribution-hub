// src/components/AuthModal.tsx
import React, { useState } from 'react';
import { ShieldCheck, Mail, KeyRound, CheckCircle2, AlertTriangle, X, RefreshCw, Lock } from 'lucide-react';
import { UserRole } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserRole: UserRole;
  onLoginSuccess: (user: { email: string; role: UserRole; name: string }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUserRole,
  onLoginSuccess
}) => {
  const [step, setStep] = useState<'REQUEST' | 'VERIFY'>('REQUEST');
  const [email, setEmail] = useState('admin@pelsergroup.co.za');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devTestOtp, setDevTestOtp] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to request OTP');
      }

      setMessage(data.message);
      if (data.devTestOtp) {
        setDevTestOtp(data.devTestOtp);
        setOtp(data.devTestOtp); // auto-populate in development testing mode for convenience
      }
      setStep('VERIFY');
    } catch (err: any) {
      setError(err.message || 'Error requesting OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'OTP verification failed');
      }

      onLoginSuccess(data.user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Invalid OTP code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl space-y-4">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-[#C8102E] flex items-center justify-center text-white font-black text-sm">
              P
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">PELSER ONE Authentication</h3>
              <p className="text-[11px] text-neutral-400">POPIA & RBAC Compliant Session</p>
            </div>
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-red-950/60 border border-red-500/40 rounded-xl text-red-200 flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === 'REQUEST' ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div className="space-y-1">
                <label className="font-semibold text-neutral-300 block">Registered Email Address:</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="practitioner@pelsergroup.co.za"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-white text-xs focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <span className="text-[10px] text-neutral-500 block">
                  Authorised Pelser practitioner, administrator, or external partner email.
                </span>
              </div>

              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 space-y-1">
                <div className="font-semibold text-white flex items-center space-x-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Passwordless One-Time PIN</span>
                </div>
                <p className="text-[11px] text-neutral-400">
                  Pelser One uses single-use 6-digit cryptographic PINs expiring after 10 minutes with strict 3-attempt lockouts.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] text-white font-bold text-xs flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 transition-colors"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
                <span>{loading ? 'Generating PIN...' : 'Request 6-Digit OTP'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {devTestOtp && (
                <div className="p-3 bg-amber-950/40 border border-amber-500/40 rounded-xl text-amber-200 space-y-1">
                  <div className="font-bold text-[11px] flex items-center space-x-1.5 text-amber-300">
                    <span>DEVELOPMENT ENVIRONMENT NOTICE</span>
                  </div>
                  <p className="text-[10px] text-neutral-300">
                    No SMTP email gateway configured in this environment. Your verified 6-digit test PIN is:
                  </p>
                  <div className="text-center font-mono font-black text-lg text-white bg-neutral-900 py-1 rounded border border-neutral-700 tracking-widest">
                    {devTestOtp}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold text-neutral-300 block">Enter 6-Digit PIN:</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-white font-mono text-center tracking-widest text-base font-bold focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] text-neutral-500 pt-1">
                  <span>Expires in 10 minutes</span>
                  <button
                    type="button"
                    onClick={() => setStep('REQUEST')}
                    className="text-[#C8102E] hover:underline cursor-pointer"
                  >
                    Change Email / Resend
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="w-full py-2.5 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] text-white font-bold text-xs flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 transition-colors"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                <span>{loading ? 'Verifying Session...' : 'Verify & Open Session'}</span>
              </button>
            </form>
          )}
        </div>

        <div className="px-6 py-3 border-t border-neutral-800 bg-neutral-950 text-right">
          <button
            onClick={onClose}
            className="text-xs text-neutral-400 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
