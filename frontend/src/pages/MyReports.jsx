import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { fetchMyIssues, upvoteIssue } from '../services/api';
import { MapPin, Clock, ThumbsUp, Loader2, FileText, AlertCircle, Calendar, Image as ImageIcon, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { PageHeroBanner } from '../components/Layout/PageShell';
import { toast } from 'react-toastify';

const BACKEND = import.meta.env.VITE_BACKEND_URL?.replace('/api', '') || 'http://localhost:5000';

const STATUS_STYLES = {
  Submitted:     { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-400', border: 'border-yellow-200' },
  Verified:      { bg: 'bg-blue-100',   text: 'text-blue-700',   dot: 'bg-blue-400',   border: 'border-blue-200' },
  Assigned:      { bg: 'bg-indigo-100', text: 'text-indigo-700', dot: 'bg-indigo-400', border: 'border-indigo-200' },
  'In Progress': { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-400', border: 'border-orange-200' },
  Resolved:      { bg: 'bg-green-100',  text: 'text-green-700',  dot: 'bg-green-400',  border: 'border-green-200' },
  Closed:        { bg: 'bg-gray-100',   text: 'text-gray-600',   dot: 'bg-gray-400',   border: 'border-gray-200' },
};

const PRIORITY_STYLES = {
  Low:      'bg-sky-100 text-sky-700',
  Medium:   'bg-yellow-100 text-yellow-700',
  High:     'bg-orange-100 text-orange-700',
  Critical: 'bg-red-100 text-red-700',
};

/* ── Progress tracker ── */
const STATUS_STEPS = ['Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved'];
function StatusProgress({ status }) {
  const idx = STATUS_STEPS.indexOf(status);
  const current = idx === -1 ? (status === 'Closed' ? STATUS_STEPS.length : 0) : idx;
  return (
    <div className="flex items-center gap-1 mt-3">
      {STATUS_STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-1 flex-1">
          <div className={`h-1.5 flex-1 rounded-full transition-all ${i <= current ? 'bg-blue-500' : 'bg-gray-200'}`}/>
          {i === STATUS_STEPS.length - 1 && (
            <div className={`w-2 h-2 rounded-full shrink-0 ${i <= current ? 'bg-blue-500' : 'bg-gray-200'}`}/>
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Issue card ── */
function ReportCard({ issue, onUpvote }) {
  const [expanded, setExpanded] = useState(false);
  const [voting, setVoting] = useState(false);
  const s = STATUS_STYLES[issue.status] || STATUS_STYLES.Closed;
  const p = PRIORITY_STYLES[issue.priority] || PRIORITY_STYLES.Low;

  const handleUpvote = async () => {
    setVoting(true);
    try { await onUpvote(issue.id); }
    finally { setVoting(false); }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden">
      {/* Image */}
      {issue.media_url && (
        <div className="relative h-44 overflow-hidden">
          <img src={`${BACKEND}${issue.media_url}`} alt="Issue photo"
            className="w-full h-full object-cover"/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"/>
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-white text-xs font-medium">
            <ImageIcon size={12}/> Photo attached
          </div>
        </div>
      )}

      <div className="p-5">
        {/* Badges row */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="text-xs font-semibold px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full">
            {issue.categories?.name || 'General'}
          </span>
          <span className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${s.bg} ${s.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`}/>
            {issue.status}
          </span>
          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${p}`}>
            {issue.priority} Priority
          </span>
        </div>

        {/* Title */}
        <h3 className="font-bold text-gray-900 text-base mb-2 leading-snug">{issue.title}</h3>

        {/* Description */}
        <p className={`text-sm text-gray-600 leading-relaxed mb-1 ${expanded ? '' : 'line-clamp-3'}`}>
          {issue.description}
        </p>
        {issue.description?.length > 150 && (
          <button onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 mb-3 transition font-medium">
            {expanded ? <><ChevronUp size={12}/> Show less</> : <><ChevronDown size={12}/> Read more</>}
          </button>
        )}

        {/* Progress bar */}
        <StatusProgress status={issue.status}/>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Location</p>
            <p className="text-xs font-semibold text-gray-700 tabular-nums">
              {issue.lat?.toFixed(5)}, {issue.lng?.toFixed(5)}
            </p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Submitted</p>
            <p className="text-xs font-semibold text-gray-700">
              {new Date(issue.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
          {issue.address && (
            <div className="col-span-2 bg-gray-50 rounded-xl p-3">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Address</p>
              <p className="text-xs text-gray-700 leading-relaxed">{issue.address}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <button
            onClick={handleUpvote}
            disabled={voting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-blue-50 hover:text-blue-600 text-gray-500 text-xs font-semibold transition disabled:opacity-50"
          >
            <ThumbsUp size={13}/>
            {issue.upvotes_count || 0} upvotes
          </button>
          <a
            href={`https://www.openstreetmap.org/?mlat=${issue.lat}&mlon=${issue.lng}&zoom=16`}
            target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-medium transition"
          >
            <ExternalLink size={12}/> View on map
          </a>
        </div>
      </div>
    </div>
  );
}

export default function MyReports() {
  const { user, openReportModal } = useAppStore();
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchMyIssues()
      .then(data => setIssues(data.issues || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  const handleUpvote = async (id) => {
    try {
      const { upvotes_count } = await upvoteIssue(id);
      setIssues(prev => prev.map(i => i.id === id ? { ...i, upvotes_count } : i));
      toast.success('Upvoted!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const resolved = issues.filter(i => ['Resolved','Closed'].includes(i.status)).length;
  const active   = issues.filter(i => !['Resolved','Closed'].includes(i.status)).length;

  const FILTERS = ['All', 'Submitted', 'In Progress', 'Resolved', 'Closed'];
  const filtered = filter === 'All' ? issues : issues.filter(i => i.status === filter);

  return (
    <div className="min-h-screen bg-white">
      <PageHeroBanner
        title="My Reports"
        subtitle="Track the status of every issue you've submitted to the city."
      />

      <div className="relative z-10 -mt-10 max-w-5xl mx-auto px-4 pb-16">
        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Submitted', value: issues.length, color: 'text-blue-600',   bg: 'bg-blue-50' },
            { label: 'Active',          value: active,        color: 'text-orange-500', bg: 'bg-orange-50' },
            { label: 'Resolved',        value: resolved,      color: 'text-green-600',  bg: 'bg-green-50' },
          ].map(s => (
            <div key={s.label} className={`${s.bg} rounded-2xl border border-white shadow-sm p-5 text-center`}>
              <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 font-medium mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        {issues.length > 0 && (
          <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
            {FILTERS.map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  filter === f
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}>
                {f}
                {f !== 'All' && (
                  <span className="ml-1.5 opacity-70">
                    ({issues.filter(i => i.status === f).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-48 gap-3 text-gray-400">
            <Loader2 className="animate-spin" size={24}/>
            <span className="text-sm">Loading your reports...</span>
          </div>
        ) : issues.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-16 text-center">
            <FileText size={44} className="text-gray-200 mx-auto mb-4"/>
            <h3 className="text-lg font-bold text-gray-700 mb-2">No reports yet</h3>
            <p className="text-sm text-gray-400 mb-6">You haven't submitted any reports. Spot an issue? Report it now.</p>
            <button onClick={openReportModal}
              className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full text-sm transition shadow-md flex items-center gap-2 mx-auto">
              <AlertCircle size={15}/> Report an Issue
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">
            No {filter} reports found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map(issue => (
              <ReportCard key={issue.id} issue={issue} onUpvote={handleUpvote}/>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
