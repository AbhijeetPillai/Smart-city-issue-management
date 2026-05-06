import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { fetchIssues, login as loginApi, upvoteIssue } from '../services/api';
import IssueMap from '../components/Map/IssueMap';
import { toast } from 'react-toastify';
import {
  MapPin, Clock, CheckCircle2, Users, Building2,
  AlertCircle, ClipboardList, Map, Phone, Eye, EyeOff, Loader2, ThumbsUp
} from 'lucide-react';

/* ── Live clock + date ── */
function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/* ── Reverse-geocode: uses OpenCage if key set, else Nominatim (free) ── */
async function reverseGeocode(lat, lng) {
  const key = import.meta.env.VITE_GEOCODING_API_KEY;
  try {
    if (key) {
      const res = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=${key}&limit=1&language=en`
      );
      const data = await res.json();
      const c = data.results?.[0]?.components || {};
      return c.city || c.town || c.village || c.county || c.state || 'Your Location';
    }
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      { headers: { 'Accept-Language': 'en', 'User-Agent': 'CivicPulse/1.0' } }
    );
    const data = await res.json();
    const a = data.address || {};
    return a.city || a.town || a.village || a.county || a.state_district || a.state || 'Your Location';
  } catch {
    return 'Your Location';
  }
}

/* ── City skyline SVG background ── */
function CitySkyline() {
  return (
    <svg
      viewBox="0 0 1440 320"
      className="absolute bottom-0 left-0 w-full"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Sky gradient buildings */}
      <g opacity="0.35">
        {/* Far buildings */}
        <rect x="0"    y="180" width="40"  height="140" fill="#60a5fa" rx="2"/>
        <rect x="45"   y="160" width="30"  height="160" fill="#3b82f6" rx="2"/>
        <rect x="80"   y="140" width="50"  height="180" fill="#60a5fa" rx="2"/>
        <rect x="135"  y="170" width="35"  height="150" fill="#93c5fd" rx="2"/>
        <rect x="175"  y="120" width="45"  height="200" fill="#3b82f6" rx="2"/>
        <rect x="225"  y="150" width="30"  height="170" fill="#60a5fa" rx="2"/>
        <rect x="260"  y="100" width="55"  height="220" fill="#2563eb" rx="2"/>
        <rect x="320"  y="130" width="40"  height="190" fill="#60a5fa" rx="2"/>
        <rect x="365"  y="160" width="35"  height="160" fill="#93c5fd" rx="2"/>
        <rect x="405"  y="110" width="60"  height="210" fill="#3b82f6" rx="2"/>
        <rect x="470"  y="140" width="40"  height="180" fill="#60a5fa" rx="2"/>
        <rect x="515"  y="90"  width="50"  height="230" fill="#2563eb" rx="2"/>
        <rect x="570"  y="130" width="35"  height="190" fill="#60a5fa" rx="2"/>
        <rect x="610"  y="155" width="45"  height="165" fill="#93c5fd" rx="2"/>
        <rect x="660"  y="105" width="55"  height="215" fill="#3b82f6" rx="2"/>
        <rect x="720"  y="135" width="40"  height="185" fill="#60a5fa" rx="2"/>
        <rect x="765"  y="115" width="50"  height="205" fill="#2563eb" rx="2"/>
        <rect x="820"  y="145" width="35"  height="175" fill="#60a5fa" rx="2"/>
        <rect x="860"  y="125" width="60"  height="195" fill="#3b82f6" rx="2"/>
        <rect x="925"  y="160" width="40"  height="160" fill="#93c5fd" rx="2"/>
        <rect x="970"  y="100" width="55"  height="220" fill="#2563eb" rx="2"/>
        <rect x="1030" y="140" width="45"  height="180" fill="#60a5fa" rx="2"/>
        <rect x="1080" y="120" width="50"  height="200" fill="#3b82f6" rx="2"/>
        <rect x="1135" y="150" width="35"  height="170" fill="#60a5fa" rx="2"/>
        <rect x="1175" y="110" width="60"  height="210" fill="#2563eb" rx="2"/>
        <rect x="1240" y="135" width="40"  height="185" fill="#60a5fa" rx="2"/>
        <rect x="1285" y="160" width="35"  height="160" fill="#93c5fd" rx="2"/>
        <rect x="1325" y="115" width="55"  height="205" fill="#3b82f6" rx="2"/>
        <rect x="1385" y="145" width="55"  height="175" fill="#60a5fa" rx="2"/>
        {/* Windows */}
        {[80,175,260,405,515,660,765,860,970,1080,1175].map((x, i) => (
          <g key={i}>
            <rect x={x+8}  y={140+(i%3)*20} width="8" height="8" fill="#fef08a" opacity="0.8"/>
            <rect x={x+22} y={140+(i%3)*20} width="8" height="8" fill="#fef08a" opacity="0.6"/>
            <rect x={x+8}  y={165+(i%3)*20} width="8" height="8" fill="#fef08a" opacity="0.5"/>
            <rect x={x+22} y={165+(i%3)*20} width="8" height="8" fill="#fef08a" opacity="0.7"/>
          </g>
        ))}
      </g>
      {/* Road */}
      <rect x="0" y="270" width="1440" height="50" fill="#94a3b8" opacity="0.4"/>
      <rect x="0" y="278" width="1440" height="4"  fill="#e2e8f0" opacity="0.6"/>
      {/* Trees */}
      {[50,150,300,450,600,750,900,1050,1200,1350].map((x, i) => (
        <g key={i}>
          <rect x={x+8} y="255" width="6" height="18" fill="#4ade80" opacity="0.7"/>
          <ellipse cx={x+11} cy="252" rx="12" ry="10" fill="#22c55e" opacity="0.8"/>
        </g>
      ))}
    </svg>
  );
}

/* ── Inline Login Card ── */
function LoginCard() {
  const { login } = useAppStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { user, token } = await loginApi(form);
      login(user, token);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-6 w-full max-w-[300px] border border-white/60">
      {/* Avatar */}
      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center border-4 border-white shadow-md">
          <div className="w-8 h-8 bg-orange-400 rounded-full flex items-end justify-center overflow-hidden">
            <div className="w-5 h-5 bg-orange-300 rounded-full mb-0.5" />
          </div>
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-500 text-center mb-3 bg-red-50 rounded-lg px-3 py-2">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </div>
          <input
            type="email"
            required
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            placeholder="Email or Mobile Number"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition"
          />
        </div>

        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          <input
            type={showPw ? 'text' : 'password'}
            required
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            placeholder="Password"
            className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition"
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPw ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-md shadow-orange-300/40 transition flex items-center justify-center gap-2 text-sm"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : 'Login'}
        </button>
      </form>

      <div className="mt-3 flex items-center gap-2">
        <input type="checkbox" id="remember" className="accent-orange-500 w-3.5 h-3.5" />
        <label htmlFor="remember" className="text-xs text-gray-500">Remember me</label>
      </div>

      <div className="mt-2 text-center space-y-1">
        <p className="text-xs text-blue-500 hover:underline cursor-pointer">Forgot Password?</p>
        <p className="text-xs text-gray-500">
          New user?{' '}
          <Link to="/register" className="text-blue-600 font-semibold hover:underline">
            Register now
          </Link>
        </p>
      </div>
    </div>
  );
}

/* ── Main Home ── */
export default function Home() {
  const { issues, setIssues, openReportModal, user } = useAppStore();
  const navigate = useNavigate();
  const now = useClock();
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState({ name: 'Locating...', lat: null, lng: null });

  /* Geolocation + reverse geocode */
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude: lat, longitude: lng } = pos.coords;
          const name = await reverseGeocode(lat, lng);
          setLocation({ name, lat, lng });
        },
        () => setLocation({ name: 'Location unavailable', lat: null, lng: null }),
        { timeout: 8000 }
      );
    } else {
      setLocation({ name: 'Geolocation not supported', lat: null, lng: null });
    }
  }, []);

  /* Fetch issues */
  useEffect(() => {
    fetchIssues()
      .then(data => setIssues(data.issues || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const resolved = issues.filter(i => ['Resolved', 'Closed'].includes(i.status)).length;

  const featureCards = [
    {
      icon: <MapPin size={28} className="text-red-500" />,
      bg: 'bg-red-50',
      title: 'Report an Issue',
      desc: 'Submit complaints with ease',
      action: () => openReportModal(),
    },
    {
      icon: <ClipboardList size={28} className="text-blue-500" />,
      bg: 'bg-blue-50',
      title: 'Track Complaint',
      desc: 'Monitor your complaint status',
      action: () => user ? navigate('/my-reports') : navigate('/login'),
    },
    {
      icon: <Map size={28} className="text-green-500" />,
      bg: 'bg-green-50',
      title: 'View City Map',
      desc: 'See reported issues in your area',
      action: () => document.getElementById('city-map')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      icon: <Phone size={28} className="text-orange-500" />,
      bg: 'bg-orange-50',
      title: 'Emergency Contacts',
      desc: 'Access important helplines',
      action: () => {},
    },
  ];

  const stats = [
    { icon: <CheckCircle2 size={28} className="text-green-500" />, value: `${resolved > 0 ? resolved : '10,000'}+`, label: 'Issues Resolved' },
    { icon: <Clock size={28} className="text-blue-500" />,         value: '48 Hours',  label: 'Average Resolution Time' },
    { icon: <Users size={28} className="text-indigo-500" />,       value: '5,000+',    label: 'Active Citizens' },
    { icon: <Building2 size={28} className="text-teal-500" />,     value: '25+',       label: 'City Departments' },
  ];

  return (
    <div className="min-h-screen bg-white">

      {/* ── Location / Time bar ── */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <MapPin size={13} className="text-blue-200" />
            <span className="text-blue-100">Location:</span>
            <span className="font-semibold">{location.name}</span>
          </span>
          {location.lat && (
            <span className="text-blue-200 hidden sm:inline">
              {location.lat.toFixed(4)}°N, {location.lng.toFixed(4)}°E
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <Clock size={13} className="text-blue-200" />
            <span className="font-semibold tabular-nums">{timeStr}</span>
          </span>
          <span className="text-blue-100 hidden sm:inline">{dateStr}</span>
        </div>
      </div>

      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-300 via-sky-200 to-sky-100 min-h-[480px] flex items-center">
        {/* Sky clouds */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-8 left-[10%] w-32 h-10 bg-white/60 rounded-full blur-sm" />
          <div className="absolute top-12 left-[15%] w-20 h-8 bg-white/50 rounded-full blur-sm" />
          <div className="absolute top-6 right-[20%] w-40 h-12 bg-white/60 rounded-full blur-sm" />
          <div className="absolute top-14 right-[25%] w-24 h-8 bg-white/50 rounded-full blur-sm" />
          <div className="absolute top-4 left-[45%] w-28 h-9 bg-white/55 rounded-full blur-sm" />
        </div>

        {/* City skyline */}
        <CitySkyline />

        {/* Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row items-center justify-between gap-10">
          {/* Left: Hero text */}
          <div className="flex-1 max-w-xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-4">
              Report Issues.<br />
              <span className="text-gray-800">Improve Your City.</span>
            </h1>
            <p className="text-gray-700 text-base mb-8 max-w-md leading-relaxed">
              Empowering citizens to report civic problems, track resolutions,
              and contribute to a cleaner, safer, and smarter city.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={openReportModal}
                className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-full shadow-lg shadow-green-400/30 transition flex items-center gap-2 text-sm"
              >
                <AlertCircle size={16} />
                Report an Issue
              </button>
              <button
                onClick={() => user ? navigate('/my-reports') : navigate('/login')}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full shadow-lg shadow-blue-400/30 transition flex items-center gap-2 text-sm"
              >
                <ClipboardList size={16} />
                Track Complaint
              </button>
            </div>
          </div>

          {/* Right: Login card (only when not logged in) */}
          {!user ? (
            <div className="shrink-0">
              <LoginCard />
            </div>
          ) : (
            <div className="shrink-0 bg-white/80 backdrop-blur-md rounded-3xl shadow-xl p-6 w-[280px] border border-white/60 text-center">
              <div className="w-16 h-16 bg-gradient-to-tr from-orange-400 to-orange-500 rounded-full flex items-center justify-center text-white font-extrabold text-2xl mx-auto mb-3 shadow-md">
                {user.full_name?.charAt(0).toUpperCase()}
              </div>
              <p className="font-bold text-gray-900 text-base">{user.full_name}</p>
              <p className="text-xs text-gray-500 mb-1">{user.email}</p>
              <span className={`inline-block text-[10px] font-bold px-3 py-0.5 rounded-full mb-4 ${
                user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'
              }`}>
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={openReportModal}
                  className="flex-1 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl transition"
                >
                  Report Issue
                </button>
                {user.role === 'admin' && (
                  <button
                    onClick={() => navigate('/admin')}
                    className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition"
                  >
                    Dashboard
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Feature Cards ── */}
      <section className="bg-white py-8 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {featureCards.map((card, i) => (
            <button
              key={i}
              onClick={card.action}
              className="flex items-center gap-4 p-5 bg-white rounded-2xl shadow-md hover:shadow-lg border border-gray-100 transition-all hover:-translate-y-0.5 text-left group"
            >
              <div className={`p-3 rounded-xl ${card.bg} shrink-0 group-hover:scale-110 transition-transform`}>
                {card.icon}
              </div>
              <div>
                <p className="font-bold text-gray-900 text-sm leading-tight">{card.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{card.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section className="bg-gray-50 py-8 px-6 border-t border-gray-100">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <div key={i} className="flex items-center gap-4 p-5 bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="shrink-0">{s.icon}</div>
              <div>
                <p className="text-2xl font-extrabold text-gray-900 leading-tight">{s.value}</p>
                <p className="text-xs text-gray-500 font-medium">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── City Map Section ── */}
      <section id="city-map" className="py-10 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-extrabold text-gray-900">Live Issue Map</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {loading ? 'Loading reports...' : `${issues.length} active reports in your city`}
              </p>
            </div>
            {location.lat && (
              <div className="flex items-center gap-2 text-sm text-blue-600 font-medium bg-blue-50 px-4 py-2 rounded-full">
                <MapPin size={14} />
                {location.name}
              </div>
            )}
          </div>

          {loading ? (
            <div className="h-[420px] bg-gray-100 rounded-2xl flex items-center justify-center">
              <Loader2 className="animate-spin text-blue-500" size={32} />
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-200 h-[420px]">
              <IssueMap issues={issues} userLat={location.lat} userLng={location.lng} />
            </div>
          )}
        </div>
      </section>

      {/* ── Recent Reports ── */}
      <section className="py-10 px-6 bg-gray-50 border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-extrabold text-gray-900 mb-5">Recent Reports</h2>
          {loading ? (
            <div className="flex items-center justify-center h-32 text-gray-400 gap-2">
              <Loader2 className="animate-spin" size={20} />
              <span className="text-sm">Loading...</span>
            </div>
          ) : issues.length === 0 ? (
            <p className="text-center text-gray-400 py-12 text-sm">No issues reported yet. Be the first!</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {issues.slice(0, 6).map(issue => (
                <IssueCard key={issue.id} issue={issue} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── FAB ── */}
      <button
        onClick={openReportModal}
        className="fixed bottom-8 right-8 bg-orange-500 hover:bg-orange-600 text-white rounded-full px-5 py-3.5 shadow-xl hover:shadow-2xl hover:scale-105 transition-all z-50 flex items-center gap-2 font-bold text-sm"
      >
        <AlertCircle size={18} />
        Report an Issue
      </button>
    </div>
  );
}

/* ── Issue card ── */
const STATUS_COLORS = {
  Submitted:     'bg-yellow-100 text-yellow-700',
  Verified:      'bg-blue-100 text-blue-700',
  Assigned:      'bg-indigo-100 text-indigo-700',
  'In Progress': 'bg-orange-100 text-orange-700',
  Resolved:      'bg-green-100 text-green-700',
  Closed:        'bg-gray-100 text-gray-600',
};

function IssueCard({ issue }) {
  const { user, updateIssue } = useAppStore();
  const [voting, setVoting] = useState(false);

  const handleUpvote = async (e) => {
    e.stopPropagation();
    if (!user) { toast.info('Sign in to upvote issues.'); return; }
    setVoting(true);
    try {
      const { upvotes_count } = await upvoteIssue(issue.id);
      updateIssue({ ...issue, upvotes_count });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setVoting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-4">
      <div className="flex items-start justify-between mb-2 gap-2">
        <span className="text-xs font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md">
          {issue.categories?.name || 'General'}
        </span>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${STATUS_COLORS[issue.status] || STATUS_COLORS.Closed}`}>
          {issue.status}
        </span>
      </div>
      <h4 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-1">{issue.title}</h4>
      <p className="text-xs text-gray-500 line-clamp-2 mb-3">{issue.description}</p>
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <MapPin size={11} />
          {issue.lat?.toFixed(3)}, {issue.lng?.toFixed(3)}
        </span>
        <div className="flex items-center gap-3">
          <span>{new Date(issue.created_at).toLocaleDateString()}</span>
          <button
            onClick={handleUpvote}
            disabled={voting}
            className="flex items-center gap-1 text-gray-400 hover:text-blue-600 transition disabled:opacity-50"
          >
            <ThumbsUp size={12} />
            <span>{issue.upvotes_count || 0}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
