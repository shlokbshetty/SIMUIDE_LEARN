import { useState, type FormEvent } from 'react';
import { LogOut, User, X } from 'lucide-react';
import { loginAccount, logoutAccount, registerAccount, type AuthUser } from '../../api/auth';

interface AuthDialogProps {
  open: boolean;
  user: AuthUser | null;
  darkMode: boolean;
  onClose: () => void;
  onAuthChange: (user: AuthUser | null) => void;
}

export function AuthDialog({ open, user, darkMode, onClose, onAuthChange }: AuthDialogProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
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
            {user ? 'SimuIDE Account' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </span>
          <button onClick={onClose} title="Close" className="opacity-60 hover:opacity-100 p-1 rounded">
            <X size={16} />
          </button>
        </div>

        <div className="p-4">
          {user ? (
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
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
