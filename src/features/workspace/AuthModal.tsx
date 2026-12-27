import { useState } from 'react';
import { Clock, LogIn, LogOut, ShieldCheck, X } from 'lucide-react';
import { signInWithGoogle, signOutFirebase, type AuthUserSummary } from '../../lib/firebase';
import { formatRemaining, startGuestSession, type GuestStatus } from '../../lib/guestSession';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: AuthUserSummary | null;
  firebaseConfigured: boolean;
  guestStatus: GuestStatus;
  onGuestChange: (status: GuestStatus) => void;
  darkMode?: boolean;
}

export function AuthModal({
  open,
  onClose,
  user,
  firebaseConfigured,
  guestStatus,
  onGuestChange,
  darkMode = false,
}: AuthModalProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dm = darkMode;

  if (!open) return null;

  const handleGoogle = async () => {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
    } finally {
      setBusy(false);
    }
  };

  const handleGuest = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await startGuestSession();
      onGuestChange(res.status);
      if (res.ok) onClose();
      else setError(res.error || 'Guest limit reached.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutFirebase();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Account & Sync"
        onClick={(e) => e.stopPropagation()}
        className={`w-[420px] max-w-full rounded-xl border shadow-2xl ${
          dm ? 'bg-[#1f232a] border-white/10 text-[#f1f4f9]' : 'bg-white border-[#e1e3e2] text-[#191e25]'
        }`}
      >
        <div className={`flex items-center justify-between px-4 py-3 border-b ${dm ? 'border-white/10' : 'border-[#e1e3e2]'}`}>
          <span className="text-[14px] font-bold">Account &amp; Cloud Sync</span>
          <button onClick={onClose} className="p-1 opacity-60 hover:opacity-100" title="Close">
            <X size={16} />
          </button>
        </div>

        <div className="p-4 space-y-3 text-[12.5px]">
          {user ? (
            <div className="space-y-3">
              <div className={`flex items-center gap-3 p-3 rounded-lg border ${dm ? 'bg-[#181b20] border-white/10' : 'bg-[#fcfcfa] border-[#e1e3e2]'}`}>
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="w-9 h-9 rounded-full" />
                ) : (
                  <ShieldCheck size={28} className="text-[#16a34a]" />
                )}
                <div className="min-w-0">
                  <div className="font-semibold truncate">{user.displayName || 'Google User'}</div>
                  <div className="text-[11px] opacity-70 truncate">{user.email}</div>
                </div>
              </div>
              <p className="text-[11.5px] opacity-80">
                Signed in via Firebase Auth. Your Learn progress and saved circuits sync to Firestore.
              </p>
              <button
                onClick={handleSignOut}
                disabled={busy}
                className="w-full h-9 flex items-center justify-center gap-2 rounded-lg border font-medium hover:bg-black/5"
                style={{ borderColor: dm ? 'rgba(255,255,255,0.15)' : '#d0d5d3' }}
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
          ) : (
            <>
              <p className="opacity-80">
                Sign in with Google to save circuits and Learn progress to Firebase Firestore, or use a 1-hour Guest pass (once per 24 hours per device).
              </p>

              <button
                onClick={handleGoogle}
                disabled={busy || !firebaseConfigured}
                className="w-full h-10 flex items-center justify-center gap-2 rounded-lg bg-[#c84b14] text-white font-semibold hover:bg-[#ae3f0f] disabled:opacity-45 transition-colors"
              >
                <LogIn size={15} />
                {firebaseConfigured ? 'Continue with Google (Firebase)' : 'Google Auth (Add VITE_FIREBASE_* keys)'}
              </button>

              {!firebaseConfigured && (
                <div className={`p-2.5 rounded-lg border text-[11px] ${dm ? 'bg-[#181b20] border-white/10 text-[#94a3b8]' : 'bg-[#fff7f3] border-[#f3c4ae] text-[#7c2d12]'}`}>
                  Firebase config not found in <code>.env</code> yet. Guest mode works locally right now.
                </div>
              )}

              <div className="relative py-1 flex items-center">
                <div className={`flex-1 border-t ${dm ? 'border-white/10' : 'border-[#e1e3e2]'}`} />
                <span className="px-2 text-[10px] uppercase tracking-wider opacity-60">or</span>
                <div className={`flex-1 border-t ${dm ? 'border-white/10' : 'border-[#e1e3e2]'}`} />
              </div>

              <button
                onClick={handleGuest}
                disabled={busy || guestStatus.expiredInCooldown}
                className={`w-full h-9 flex items-center justify-center gap-2 rounded-lg border font-medium disabled:opacity-50 ${
                  dm ? 'border-white/15 bg-[#252a32] hover:bg-white/10' : 'border-[#d0d5d3] bg-[#fcfcfa] hover:bg-[#eef0ef]'
                }`}
              >
                <Clock size={14} />
                {guestStatus.active
                  ? `Guest active (${formatRemaining(guestStatus.remainingMs)} left)`
                  : guestStatus.expiredInCooldown
                    ? `Guest cooldown (${formatRemaining(guestStatus.cooldownRemainingMs)} left)`
                    : 'Continue as Guest (1 hour / 24h)'}
              </button>
            </>
          )}

          {error && (
            <div className="p-2.5 rounded-lg bg-[#fef2f2] border border-[#fca5a5] text-[#991b1b] text-[11.5px]">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
