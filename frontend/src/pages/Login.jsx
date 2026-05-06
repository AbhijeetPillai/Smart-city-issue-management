import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { login as loginApi } from '../services/api';
import { Eye, EyeOff, Loader2, MapPin, CheckCircle2, Shield, Users } from 'lucide-react';
import { toast } from 'react-toastify';
import { CitySkyline } from '../components/Layout/PageShell';

export default function Login() {
  const { login } = useAppStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { user, token } = await loginApi(form);
      login(user, token);
      toast.success(`Welcome back, ${user.full_name?.split(' ')[0]}!`);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">

      {/* ── Left panel: city illustration ── */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-gradient-to-b from-sky-400 via-sky-300 to-sky-100 flex-col justify-between">
        {/* Clouds */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-8  left-[10%] w-36 h-10 bg-white/50 rounded-full blur-md"/>
          <div className="absolute top-14 left-[18%] w-24 h-8  bg-white/40 rounded-full blur-md"/>
          <div className="absolute top-6  right-[12%] w-44 h-12 bg-white/50 rounded-full blur-md"/>
          <div className="absolute top-20 right-[20%] w-28 h-8  bg-white/40 rounded-full blur-md"/>
          <div className="absolute top-4  left-[44%] w-32 h-9  bg-white/45 rounded-full blur-md"/>
        </div>

        {/* Skyline at bottom */}
        <CitySkyline />

        {/* Branding */}
        <div className="relative z-10 px-12 pt-12">
          <Link to="/" className="flex items-center gap-3 mb-16">
            <div className="flex items-end gap-0.5">
              <div className="w-3 h-5 bg-green-500 rounded-sm shadow"/>
              <div className="w-3 h-7 bg-blue-700 rounded-sm shadow"/>
              <div className="w-3 h-4 bg-green-400 rounded-sm shadow"/>
            </div>
            <span className="text-xl font-extrabold text-gray-900">Smart City</span>
          </Link>

          <h2 className="text-4xl font-extrabold text-gray-900 leading-tight mb-4">
            Report Issues.<br/>
            <span className="text-blue-700">Improve Your City.</span>
          </h2>
          <p className="text-gray-700 text-base max-w-sm leading-relaxed">
            Join thousands of citizens making their city cleaner, safer, and smarter — one report at a time.
          </p>
        </div>

        {/* Feature pills */}
        <div className="relative z-10 px-12 pb-16 flex flex-col gap-3">
          {[
            { icon: <MapPin size={16}/>,      text: 'Pin issues directly on the map' },
            { icon: <CheckCircle2 size={16}/>, text: 'Track resolution in real time' },
            { icon: <Shield size={16}/>,       text: 'Secure & private reporting' },
            { icon: <Users size={16}/>,        text: '5,000+ active citizens' },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3 bg-white/60 backdrop-blur-sm rounded-xl px-4 py-2.5 w-fit shadow-sm">
              <span className="text-blue-600">{f.icon}</span>
              <span className="text-sm font-medium text-gray-800">{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel: form ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="flex items-end gap-0.5">
              <div className="w-2.5 h-4 bg-green-500 rounded-sm"/>
              <div className="w-2.5 h-6 bg-blue-600 rounded-sm"/>
              <div className="w-2.5 h-3.5 bg-green-400 rounded-sm"/>
            </div>
            <span className="text-lg font-extrabold text-gray-900">Smart City</span>
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Sign in</h1>
            <p className="text-sm text-gray-500">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-600 font-semibold hover:underline">Register free</Link>
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm">
              <span className="shrink-0 mt-0.5">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
              <input type="email" required autoComplete="email"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                placeholder="you@example.com"/>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold text-gray-700">Password</label>
                <span className="text-xs text-blue-600 hover:underline cursor-pointer font-medium">Forgot password?</span>
              </div>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required autoComplete="current-password"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition pr-11"
                  placeholder="••••••••"/>
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition">
                  {showPw ? <EyeOff size={17}/> : <Eye size={17}/>}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded accent-blue-600"/>
              <span className="text-sm text-gray-600">Remember me for 7 days</span>
            </label>

            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/25 disabled:opacity-50 transition flex items-center justify-center gap-2 text-sm mt-2">
              {loading ? <><Loader2 size={16} className="animate-spin"/> Signing in...</> : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200"/>
            <span className="text-xs text-gray-400 font-medium">or</span>
            <div className="flex-1 h-px bg-gray-200"/>
          </div>

          {/* Demo hint */}
          <div className="p-4 bg-gradient-to-r from-blue-50 to-sky-50 rounded-2xl border border-blue-100">
            <p className="text-xs font-semibold text-blue-800 mb-1">Demo Admin Account</p>
            <p className="text-xs text-blue-600 font-mono">admin@smartcity.com</p>
            <p className="text-xs text-blue-600 font-mono">Admin@123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
