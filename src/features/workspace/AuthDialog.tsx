import { useEffect, useState, type FormEvent } from 'react';
import { Clock, LogIn, LogOut, User, X } from 'lucide-react';
import { loginAccount, logoutAccount, registerAccount, type AuthUser } from '../../api/auth';
import { ensureFirebase, signInWithGoogle, signOutFirebase, type AuthUserSummary } from '../../lib/firebase';
import { computeGuestStatus, formatRemaining, readGuestRecord, startGuestSession, type GuestStatus } from '../../lib/guestSession';

interface AuthDialogProps {
  open: boolean;
  locked?: boolean;
  user: AuthUser | null;
  firebaseUser?: AuthUserSummary | null;
  darkMode: boolean;
  onClose: () => void;
  onAuthChange: (user: AuthUser | null) => void;
  onGuestChange?: (status: GuestStatus) => void;
}

export function AuthDialog({ open, locked = false, user, firebaseUser = null, darkMode, onClose, onAuthChange, onGuestChange }: AuthDialogProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [guestStatus, setGuestStatus] = useState<GuestStatus>(() => computeGuestStatus(readGuestRecord()));

  useEffect(() => {
    if (!open) return;
    setGuestStatus(computeGuestStatus(readGuestRecord()));
    void ensureFirebase().then((r) => setFirebaseReady(r.configured));
  }, [open]);

  if (!open) return null;

  const dm = darkMode;
  const inputClass = `w-full rounded-md px-3 py-2 text-[12.5px] border outline-none focus:border-[#c84b14] ${
    dm ? 'bg-[#252a32] border-white/15 text-white placeholder-[#64748b]' : 'bg-[#fcfcfa] border-[#d0d5d3] text-[#191e25] placeholder-[#94a3b8]'
  }`;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = mode === 'login'
        ? await loginAccount({ identifier, password })
        : await registerAccount({ username, email, password });
      onAuthChange(result.user);
      setPassword('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm" onClick={() => { if (!locked) onClose(); }}>
      <div
        role="dialog"
        aria-label="Account"
        onClick={(e) => e.stopPropagation()}
        className={`w-[380px] max-w-[92vw] rounded-xl border shadow-2xl overflow-hidden ${
          dm ? 'bg-[#1f232a] border-white/15 text-[#f1f4f9]' : 'bg-white border-[#e1e3e2] text-[#191e25]'
        }`}
      >
        <div className={`flex items-center justify-between px-4 py-3 border-b ${dm ? 'border-white/10' : 'border-[#e1e3e2]'}`}>
          <span className="text-[13.5px] font-bold flex items-center gap-2" style={{ fontFamily: "'Manrope', 'DM Sans', sans-serif" }}>
            <User size={15} className="text-[#c84b14]" />
            {user || firebaseUser ? 'SimuIDE Account' : locked ? 'Sign In Required · Sandbox' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </span>
          {!locked && (
            <button onClick={onClose} title="Close" className="opacity-60 hover:opacity-100 p-1 rounded">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="p-4">
          {firebaseUser ? (
            <div className="space-y-3 text-[12.5px]">
              <div className={`flex items-center gap-3 rounded-lg border p-3 ${dm ? 'bg-[#252a32] border-white/10' : 'bg-[#fcfcfa] border-[#e1e3e2]'}`}>
                {firebaseUser.photoURL && <img src={firebaseUser.photoURL} alt="" className="w-8 h-8 rounded-full" />}
                <div className="min-w-0">
                  <div className="font-bold text-[13.5px] truncate">{firebaseUser.displayName || 'Google User'}</div>
                  <div className="opacity-70 truncate">{firebaseUser.email}</div>
                </div>
              </div>
              <p className="opacity-75 text-[11.5px]">
                Signed in with Google (Firebase Auth). Learn progress and circuits sync to Firestore.
              </p>
              <button
                type="button"
                onClick={async () => {
                  await signOutFirebase();
                  onClose();
                }}
                className="w-full h-[34px] flex items-center justify-center gap-1.5 rounded-md border border-[#dc2626]/40 text-[#dc2626] font-semibold hover:bg-[#dc2626]/10"
              >
                <LogOut size={14} /> Sign Out (Google)
              </button>
            </div>
          ) : user ? (
            <div className="space-y-3 text-[12.5px]">
              <div className={`rounded-lg border p-3 ${dm ? 'bg-[#252a32] border-white/10' : 'bg-[#fcfcfa] border-[#e1e3e2]'}`}>
                <div className="font-bold text-[13.5px]">@{user.username}</div>
                <div className="opacity-70">{user.email}</div>
              </div>
              <p className="opacity-75 text-[11.5px]">
                Signed in for owner-scoped Cloud Save, shareable circuit links, and synced Learn progress.
              </p>
              <button
                type="button"
                onClick={() => {
                  logoutAccount();
                  onAuthChange(null);
                  onClose();
                }}
                className="w-full h-[34px] flex items-center justify-center gap-1.5 rounded-md border border-[#dc2626]/40 text-[#dc2626] font-semibold hover:bg-[#dc2626]/10"
              >
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <div className="flex gap-1.5">
                {(['login', 'register'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setMode(m); setError(null); }}
                    className={`flex-1 py-1.5 rounded-md text-[12px] font-semibold ${
                      mode === m
                        ? 'bg-[#c84b14] text-white'
                        : dm ? 'bg-[#252a32] text-[#94a3b8]' : 'bg-[#eef0ef] text-[#475569]'
                    }`}
                  >
                    {m === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                ))}
              </div>
              {error && (
                <div className={`text-[11.5px] rounded-md border px-3 py-2 ${dm ? 'bg-red-500/10 border-red-500/30 text-red-300' : 'bg-red-50 border-red-200 text-red-700'}`}>
                  {error}
                </div>
              )}
              {mode === 'login' ? (
                <input
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Username or email"
                  className={inputClass}
                />
              ) : (
                <>
                  <input
                    required
                    minLength={2}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    className={inputClass}
                  />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className={inputClass}
                  />
                </>
              )}
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (6+ characters)"
                className={inputClass}
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full h-[36px] rounded-md bg-[#c84b14] text-white text-[12.5px] font-semibold hover:bg-[#ae3f0f] disabled:opacity-50"
              >
                {busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
              <div className="pt-2 border-t space-y-2" style={{ borderColor: dm ? 'rgba(255,255,255,0.1)' : '#e1e3e2' }}>
                <button
                  type="button"
                  disabled={busy || !firebaseReady}
                  onClick={async () => {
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
                  }}
                  className="w-full h-[34px] flex items-center justify-center gap-1.5 rounded-md border font-semibold text-[12.5px] disabled:opacity-45"
                  style={{ borderColor: dm ? 'rgba(255,255,255,0.18)' : '#d0d5d3' }}
                >
                  <LogIn size={14} />
                  {firebaseReady ? 'Continue with Google (Firebase)' : 'Google Auth (Add VITE_FIREBASE_* keys)'}
                </button>
                <button
                  type="button"
                  disabled={busy || guestStatus.expiredInCooldown}
                  onClick={async () => {
                    setError(null);
                    setBusy(true);
                    try {
                      const res = await startGuestSession();
                      setGuestStatus(res.status);
                      onGuestChange?.(res.status);
                      if (res.ok) onClose();
                      else setError(res.error || 'Guest limit reached (1h / 24h).');
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="w-full h-[34px] flex items-center justify-center gap-1.5 rounded-md border font-medium text-[12px] disabled:opacity-45"
                  style={{ borderColor: dm ? 'rgba(255,255,255,0.12)' : '#e1e3e2' }}
                >
                  <Clock size={13} />
                  {guestStatus.active
                    ? `Guest active (${formatRemaining(guestStatus.remainingMs)} left)`
                    : guestStatus.expiredInCooldown
                      ? `Guest cooldown (${formatRemaining(guestStatus.cooldownRemainingMs)} left)`
                      : 'Continue as Guest (1 hour / 24h)'}
                </button>
                {locked && (
                  <a href="/" className="block text-center text-[11.5px] opacity-75 underline pt-1">
                    Back to Home
                  </a>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
