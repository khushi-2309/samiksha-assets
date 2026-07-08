import React, { useState } from 'react';
import { Lock, Mail, ArrowRight, ShieldCheck, User } from 'lucide-react';

interface LoginViewProps {
  onLogin: (role: 'owner' | 'staff', token: string) => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState<'owner' | 'staff'>('owner');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Local demo bypass
      if (email === 'demo@samiksha.com' && password === '1234') {
        setTimeout(() => {
          onLogin(role, 'demo-token');
          setIsLoading(false);
        }, 800);
        return;
      }

      let res;
      if (isRegistering) {
        res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, role, name, companyName })
        });
      } else {
        res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, role })
        });
      }

      const data = await res.json();

      if (res.ok && data.success) {
        if (isRegistering) {
          setSuccessMsg('Account created successfully! Please sign in.');
          setIsRegistering(false);
        } else {
          onLogin(role, data.token);
        }
      } else {
        if (data.error === 'Database error') {
            setError(isRegistering ? 'Cannot register: Database is offline.' : 'Database is offline. Use demo@samiksha.com / 1234');
        } else {
            setError(data.error || (isRegistering ? 'Registration failed' : 'Invalid credentials'));
        }
      }
    } catch (err) {
      setError('Network error connecting to server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-bg flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-[#ebeef3] overflow-hidden">
        <div className="bg-primary-brand p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <ShieldCheck className="w-32 h-32" />
          </div>
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto flex items-center justify-center backdrop-blur-sm mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">Samiksha Assets</h1>
            <p className="text-primary-container text-sm font-medium">Enterprise Management System</p>
          </div>
        </div>

        <div className="p-8">
          <h2 className="text-xl font-bold text-text-main mb-6 text-center">
            {isRegistering ? 'Create your account' : 'Sign in to your account'}
          </h2>
          
          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="p-3 bg-error-container text-on-error-container text-sm font-bold rounded-xl text-center">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="p-3 bg-emerald-50 text-emerald-700 text-sm font-bold rounded-xl text-center border border-emerald-200">
                {successMsg}
              </div>
            )}

            <div className="flex gap-2 p-1 bg-surface-low rounded-xl mb-6">
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  role === 'owner' ? 'bg-white shadow-sm text-primary-brand' : 'text-text-variant hover:text-text-main'
                }`}
              >
                Owner
              </button>
              <button
                type="button"
                onClick={() => setRole('staff')}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  role === 'staff' ? 'bg-white shadow-sm text-primary-brand' : 'text-text-variant hover:text-text-main'
                }`}
              >
                Staff
              </button>
            </div>

            <div className="space-y-4">
              {isRegistering && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-text-variant uppercase tracking-wider mb-2">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#a1a7b5]" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-surface-low border border-[#ebeef3] rounded-xl py-3 pl-11 pr-4 text-sm font-medium focus:outline-none focus:border-primary-brand focus:ring-1 focus:ring-primary-brand transition-all"
                        placeholder="John Doe"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-variant uppercase tracking-wider mb-2">Company Name</label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#a1a7b5]" />
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full bg-surface-low border border-[#ebeef3] rounded-xl py-3 pl-11 pr-4 text-sm font-medium focus:outline-none focus:border-primary-brand focus:ring-1 focus:ring-primary-brand transition-all"
                        placeholder="Your Agency Name"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-text-variant uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#a1a7b5]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-surface-low border border-[#ebeef3] rounded-xl py-3 pl-11 pr-4 text-sm font-medium focus:outline-none focus:border-primary-brand focus:ring-1 focus:ring-primary-brand transition-all"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-text-variant uppercase tracking-wider mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#a1a7b5]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-surface-low border border-[#ebeef3] rounded-xl py-3 pl-11 pr-4 text-sm font-medium focus:outline-none focus:border-primary-brand focus:ring-1 focus:ring-primary-brand transition-all"
                    placeholder="Enter your password"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-8 bg-primary-brand hover:bg-[#0f766e] text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isRegistering ? 'Create Account' : 'Secure Sign In'}</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
            
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setError('');
                  setSuccessMsg('');
                }}
                className="text-sm font-bold text-primary-brand hover:underline"
              >
                {isRegistering ? 'Already have an account? Sign in' : 'Need an account? Register here'}
              </button>
            </div>
            
            {!isRegistering && (
              <p className="text-center text-xs text-text-variant mt-2">
                Local testing? Use <strong>demo@samiksha.com</strong> / <strong>1234</strong>
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
