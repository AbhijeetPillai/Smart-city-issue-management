import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { register as registerApi } from '../services/api';
import { Eye, EyeOff, Loader2, MapPin, CheckCircle2, Shield, Users } from 'lucide-react';
import { toast } from 'react-toastify';
import { CitySkyline } from '../components/Layout/PageShell';

export default function Register() {
  const { login } = useAppStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true); setError('');
    try {
      const { user, token } = await registerApi(form);
      login(user, token);
      toast.success('Account created! Welcome to Smart City.');
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const f = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }));

  const inputCls = "w-full px-4 py-3 rounded-2xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition";

  return (
    <div className="min-h-screen flex">

      {/* ── Left panel ── */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-gradient-to-b from-sky-400 via-sky-300 to-sky-100 flex-col justify-between">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-8  left-[10%] w-36 h-10 bg-white/50 rounded-full blur-md"/>
          <div className="absolute top-14 left-[18%] w-24 h-8  bg-white/40 rounded-full blur-md"/>
          <div className="absolute top-6  right-[12%] w-44 h-12 bg-white/50 rounded-full blur-md"/>
          <div className="absolute top-20 right-[20%] w-28 h-8  bg-white/40 rounded-full blur-md"/>
        </div>
        <CitySkyline />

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
            Be the Change<br/>
            <span className="text-green-600">Your City Needs.</span>
          </h2>
          <p className="text-gray-700 text-base max-w-sm leading-relaxed">
            Register in seconds and start making a real difference in your neighbourhood today.
          </p>
        </div>

        <div className="relative z-10 px-12 pb-16 flex flex-col gap-3">
          {[
            { icon: <MapPin size={16}/>,      text: 'Report issues with GPS precision' },
            { icon: <CheckCircle2 size={16}/>, text: 'Track every report you submit' },
            { icon: <Shield size={16}/>,       text: 'Your data is safe with us' },
            { icon: <Users size={16}/>,        text: 'Join 5,000+ active citizens' },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3 bg-white/60 backdrop-blur-sm rounded-xl px-4 py-2.5 w-fit shadow-sm">
              <span className="text-green-600">{f.icon}</span>
              <span className="text-sm font-medium text-gray-800">{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel: form ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 bg-white overflow-y-auto">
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

          <div className="mb-7">
            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Create account</h1>
            <p className="text-sm text-gray-500">
              Already registered?{' '}
              <Link to="/login" className="text-blue-600 font-semibold hover:underline">Sign in</Link>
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
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
              <input type="text" required autoComplete="name"
                value={form.full_name} onChange={f('full_name')}
                className={inputCls} placeholder="Jane Smith"/>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
              <input type="email" required autoComplete="email"
                value={form.email} onChange={f('email')}
                className={inputCls} placeholder="you@example.com"/>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Phone Number
                <span className="text-gray-400 font-normal ml-1 text-xs">(optional)</span>
              </label>
              <input type="tel" autoComplete="tel"
                value={form.phone} onChange={f('phone')}
                className={inputCls} placeholder="+91 98765 43210"/>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required autoComplete="new-password"
                  value={form.password} onChange={f('password')}
                  className={inputCls + ' pr-11'} placeholder="At least 6 characters"/>
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition">
                  {showPw ? <EyeOff size={17}/> : <Eye size={17}/>}
                </button>
              </div>
              {/* Password strength bar */}
              {form.password.length > 0 && (
                <div className="mt-2 flex gap-1">
                  {[1,2,3,4].map(i => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-all ${
                      form.password.length >= i * 3
                        ? i <= 1 ? 'bg-red-400' : i <= 2 ? 'bg-yellow-400' : i <= 3 ? 'bg-blue-400' : 'bg-green-500'
                        : 'bg-gray-200'
                    }`}/>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-green-500 hover:bg-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-500/25 disabled:opacity-50 transition flex items-center justify-center gap-2 text-sm mt-2">
              {loading ? <><Loader2 size={16} className="animate-spin"/> Creating account...</> : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-xs text-gray-400 text-center leading-relaxed">
            By creating an account you agree to our{' '}
            <span className="text-blue-600 cursor-pointer hover:underline">Terms of Service</span>
            {' '}and{' '}
            <span className="text-blue-600 cursor-pointer hover:underline">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
