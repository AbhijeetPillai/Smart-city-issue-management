import { useState, useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { updateIssueStatus } from '../../services/api';
import { ThumbsUp, MapPin, Trash2, X, Calendar, User, Image as ImageIcon, ChevronDown, ChevronUp } from 'lucide-react';

const BACKEND = import.meta.env.VITE_BACKEND_URL?.replace('/api', '') || 'http://localhost:5000';

const COLUMNS = [
  { key: 'Submitted',   label: 'Submitted',   color: 'bg-yellow-400' },
  { key: 'Verified',    label: 'Verified',    color: 'bg-blue-400' },
  { key: 'Assigned',    label: 'Assigned',    color: 'bg-indigo-400' },
  { key: 'In Progress', label: 'In Progress', color: 'bg-orange-400' },
  { key: 'Resolved',    label: 'Resolved',    color: 'bg-green-400' },
  { key: 'Closed',      label: 'Closed',      color: 'bg-gray-400' },
];

const PRIORITY_BADGE = {
  Low:      'bg-sky-100 text-sky-700',
  Medium:   'bg-yellow-100 text-yellow-700',
  High:     'bg-orange-100 text-orange-700',
  Critical: 'bg-red-100 text-red-700',
};

const SCORE_COLOR = (s) =>
  s >= 60 ? 'bg-red-500' : s >= 30 ? 'bg-orange-400' : 'bg-green-500';

/* ── Full detail modal ── */
function IssueDetailModal({ issue, onClose }) {
  if (!issue) return null;
  const s = PRIORITY_BADGE[issue.priority] || PRIORITY_BADGE.Low;
  return (
    <div className="fixed inset-0 z-[6000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}/>
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${s}`}>{issue.priority}</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                {issue.categories?.name || 'General'}
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full text-white ${SCORE_COLOR(issue.priority_score || 0)}`}>
                Score: {Math.round(issue.priority_score || 0)}
              </span>
            </div>
            <h2 className="font-bold text-gray-900 text-base leading-snug">{issue.title}</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400 shrink-0">
            <X size={18}/>
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-5">
          {/* Image */}
          {issue.media_url && (
            <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <img src={`${BACKEND}${issue.media_url}`} alt="Issue photo"
                className="w-full max-h-56 object-cover"/>
            </div>
          )}

          {/* Description */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Description</p>
            <p className="text-sm text-gray-700 leading-relaxed">{issue.description}</p>
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Reported by',  value: issue.user_profiles?.full_name || issue.user_profiles?.email || 'Anonymous', icon: <User size={13}/> },
              { label: 'Date',         value: new Date(issue.created_at).toLocaleString(), icon: <Calendar size={13}/> },
              { label: 'Location',     value: `${issue.lat?.toFixed(5)}, ${issue.lng?.toFixed(5)}`, icon: <MapPin size={13}/> },
              { label: 'Upvotes',      value: issue.upvotes_count || 0, icon: <ThumbsUp size={13}/> },
            ].map(m => (
              <div key={m.label} className="bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                  {m.icon}
                  <span className="text-[10px] font-semibold uppercase tracking-wide">{m.label}</span>
                </div>
                <p className="text-xs font-semibold text-gray-800 break-all">{m.value}</p>
              </div>
            ))}
          </div>

          {/* Address */}
          {issue.address && (
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">Address</p>
              <p className="text-xs text-gray-700">{issue.address}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Kanban card ── */
function IssueCard({ issue, draggedId, onDragStart, onDelete, onViewDetail }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      draggable
      onDragStart={e => onDragStart(e, issue.id)}
      className={`bg-white rounded-xl border border-gray-200 cursor-grab active:cursor-grabbing hover:shadow-md transition-all select-none ${
        draggedId === issue.id ? 'opacity-40' : 'opacity-100'
      }`}
    >
      {/* Image thumbnail */}
      {issue.media_url && (
        <div className="rounded-t-xl overflow-hidden h-28">
          <img src={`${BACKEND}${issue.media_url}`} alt="Issue"
            className="w-full h-full object-cover"/>
        </div>
      )}

      <div className="p-3.5">
        {/* Priority + Score */}
        <div className="flex justify-between items-start mb-2 gap-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${PRIORITY_BADGE[issue.priority] || PRIORITY_BADGE.Low}`}>
            {issue.priority}
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md text-white shrink-0 ${SCORE_COLOR(issue.priority_score || 0)}`}>
            Score: {Math.round(issue.priority_score || 0)}
          </span>
        </div>

        {/* Title */}
        <h4 className="font-semibold text-gray-800 text-xs mb-1 line-clamp-2 leading-snug">
          {issue.title}
        </h4>

        {/* Category */}
        <span className="inline-block text-[10px] font-medium px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded mb-2">
          {issue.categories?.name || 'General'}
        </span>

        {/* Description preview */}
        <p className={`text-[11px] text-gray-500 leading-relaxed mb-2 ${expanded ? '' : 'line-clamp-2'}`}>
          {issue.description}
        </p>

        {/* Expand toggle */}
        {issue.description?.length > 80 && (
          <button onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-[10px] text-blue-500 hover:text-blue-700 mb-2 transition">
            {expanded ? <><ChevronUp size={10}/> Less</> : <><ChevronDown size={10}/> More</>}
          </button>
        )}

        {/* Meta row */}
        <div className="flex items-center justify-between text-[10px] text-gray-400 font-medium pt-2 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1"><ThumbsUp size={10}/> {issue.upvotes_count || 0}</span>
            <span className="flex items-center gap-1"><MapPin size={10}/> {issue.lat?.toFixed(2)}, {issue.lng?.toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => onViewDetail(issue)}
              className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 hover:bg-blue-100 transition text-[10px] font-semibold">
              Details
            </button>
            {onDelete && (
              <button onClick={() => onDelete(issue.id)}
                className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500 transition">
                <Trash2 size={11}/>
              </button>
            )}
          </div>
        </div>

        {/* Reporter + date */}
        <div className="flex items-center justify-between text-[10px] text-gray-400 mt-1.5">
          <span className="flex items-center gap-1">
            <User size={9}/>
            {issue.user_profiles?.full_name?.split(' ')[0] || 'Anonymous'}
          </span>
          <span>{new Date(issue.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
}

/* ── Main board ── */
export default function IssueBoard({ onDelete }) {
  const { issues } = useAppStore();
  const [localIssues, setLocalIssues] = useState([]);
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [detailIssue, setDetailIssue] = useState(null);

  useEffect(() => { setLocalIssues(issues); }, [issues]);

  const handleDragStart = (e, id) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    if (!draggedId) return;
    const prev = localIssues;
    setLocalIssues(p => p.map(i => i.id === draggedId ? { ...i, status: newStatus } : i));
    setDragOverCol(null);
    try {
      await updateIssueStatus(draggedId, newStatus);
    } catch {
      setLocalIssues(prev);
    }
    setDraggedId(null);
  };

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4 w-full">
        {COLUMNS.map(col => {
          const colIssues = localIssues.filter(i => i.status === col.key);
          const isOver = dragOverCol === col.key;
          return (
            <div key={col.key}
              className={`min-w-[270px] w-[270px] rounded-2xl flex flex-col transition-colors ${
                isOver
                  ? 'bg-blue-50 border-2 border-blue-400 border-dashed'
                  : 'bg-gray-100 border-2 border-transparent'
              }`}
              onDragOver={e => { e.preventDefault(); setDragOverCol(col.key); }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={e => handleDrop(e, col.key)}
            >
              {/* Column header */}
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${col.color}`}/>
                  <h3 className="font-semibold text-sm text-gray-700">{col.label}</h3>
                </div>
                <span className="bg-white text-xs font-bold px-2 py-0.5 rounded-md text-gray-500">
                  {colIssues.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 flex flex-col gap-2.5 px-3 pb-3 min-h-[400px]">
                {colIssues.map(issue => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    draggedId={draggedId}
                    onDragStart={handleDragStart}
                    onDelete={onDelete}
                    onViewDetail={setDetailIssue}
                  />
                ))}
                {colIssues.length === 0 && (
                  <div className={`flex-1 rounded-xl flex items-center justify-center text-xs text-gray-400 border-2 border-dashed transition-colors ${
                    isOver ? 'border-blue-400 text-blue-400' : 'border-gray-200'
                  }`}>
                    {isOver ? 'Release to move here' : 'No issues'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail modal */}
      {detailIssue && (
        <IssueDetailModal issue={detailIssue} onClose={() => setDetailIssue(null)}/>
      )}
    </>
  );
}
