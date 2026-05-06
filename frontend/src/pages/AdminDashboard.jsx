import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import IssueBoard from '../components/Kanban/IssueBoard';
import { fetchIssues, fetchAllUsers, updateUserRole, toggleUserActive, fetchAnalytics, deleteIssue } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { Loader2, AlertTriangle, CheckCircle2, ListTodo, Users, LayoutDashboard, UserCog, BarChart2, UserX, UserCheck } from 'lucide-react';
import { PageHeroBanner } from '../components/Layout/PageShell';
import { toast } from 'react-toastify';

const TABS = [
  { key: 'board',     label: 'Issue Board', icon: LayoutDashboard },
  { key: 'users',     label: 'Users',       icon: UserCog },
  { key: 'analytics', label: 'Analytics',   icon: BarChart2 },
];

const ROLE_COLORS = {
  admin:   'bg-purple-100 text-purple-700',
  staff:   'bg-blue-100 text-blue-700',
  citizen: 'bg-green-100 text-green-700',
};

export default function AdminDashboard() {
  const { issues, setIssues, removeIssue, user } = useAppStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState('board');
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loadingIssues, setLoadingIssues] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    fetchIssues().then(d => setIssues(d.issues || [])).catch(console.error).finally(() => setLoadingIssues(false));
  }, [user]);

  useEffect(() => {
    if (tab === 'users' && users.length === 0) {
      setLoadingUsers(true);
      fetchAllUsers().then(d => setUsers(d.users || [])).catch(console.error).finally(() => setLoadingUsers(false));
    }
    if (tab === 'analytics' && !analytics) {
      setLoadingAnalytics(true);
      fetchAnalytics().then(d => setAnalytics(d)).catch(console.error).finally(() => setLoadingAnalytics(false));
    }
  }, [tab]);

  const handleRoleChange = async (id, role) => {
    try { const { user: u } = await updateUserRole(id, role); setUsers(p => p.map(x => x.id === id ? { ...x, role: u.role } : x)); toast.success('Role updated.'); }
    catch (err) { toast.error(err.message); }
  };
  const handleToggleActive = async (id) => {
    try { const { user: u } = await toggleUserActive(id); setUsers(p => p.map(x => x.id === id ? { ...x, is_active: u.is_active } : x)); toast.success(`User ${u.is_active ? 'activated' : 'deactivated'}.`); }
    catch (err) { toast.error(err.message); }
  };
  const handleDeleteIssue = async (id) => {
    if (!confirm('Delete this issue permanently?')) return;
    try { await deleteIssue(id); removeIssue(id); toast.success('Issue deleted.'); } catch (err) { toast.error(err.message); }
  };

  const stats = [
    { label: 'Total Reports',    value: issues.length, icon: ListTodo,      color: 'bg-blue-50 text-blue-600' },
    // Count by priority field (not score — score starts at 0 for new issues)
    { label: 'High Priority',    value: issues.filter(i => i.priority === 'High' || i.priority === 'Critical').length, icon: AlertTriangle, color: 'bg-red-50 text-red-600' },
    { label: 'Resolved',         value: issues.filter(i => ['Resolved','Closed'].includes(i.status)).length, icon: CheckCircle2, color: 'bg-green-50 text-green-600' },
    { label: 'Registered Users', value: users.length || '—', icon: Users,   color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageHeroBanner
        title="Admin Dashboard"
        subtitle="Review, assign, and resolve incoming civic reports from citizens."
      />

      <div className="relative z-10 -mt-10 max-w-7xl mx-auto px-4 pb-16">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
          {stats.map(s => (
            <div key={s.label} className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-gray-500 font-medium mb-1">{s.label}</p>
                <p className="text-3xl font-extrabold text-gray-900">{s.value}</p>
              </div>
              <div className={`p-3 rounded-xl shrink-0 ${s.color}`}>
                <s.icon size={20}/>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl w-fit mb-6">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                tab === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}>
              <t.icon size={15}/>{t.label}
            </button>
          ))}
        </div>

        {/* Board */}
        {tab === 'board' && (
          <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900">Issue Workflow Board</h3>
              <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">Drag cards to update status</span>
            </div>
            {loadingIssues ? (
              <div className="h-64 flex items-center justify-center gap-3 text-gray-400">
                <Loader2 className="animate-spin" size={20}/><span className="text-sm">Loading issues...</span>
              </div>
            ) : <IssueBoard onDelete={handleDeleteIssue}/>}
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div className="bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Registered Users</h3>
            </div>
            {loadingUsers ? (
              <div className="h-40 flex items-center justify-center gap-3 text-gray-400">
                <Loader2 className="animate-spin" size={20}/><span className="text-sm">Loading users...</span>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    {['User','Joined','Role','Status',''].map(h => (
                      <th key={h} className={`text-left px-5 py-3 text-xs font-semibold text-gray-500 ${h === 'Joined' ? 'hidden md:table-cell' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/60 transition">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                            {u.full_name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 text-xs">{u.full_name}</p>
                            <p className="text-gray-400 text-[11px]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-500 hidden md:table-cell">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3">
                        <select value={u.role} onChange={e => handleRoleChange(u.id, e.target.value)}
                          className={`text-[11px] font-bold px-2 py-1 rounded-lg border-0 outline-none cursor-pointer ${ROLE_COLORS[u.role]}`}>
                          <option value="citizen">Citizen</option>
                          <option value="staff">Staff</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button onClick={() => handleToggleActive(u.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition">
                          {u.is_active ? <UserX size={15}/> : <UserCheck size={15}/>}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Analytics */}
        {tab === 'analytics' && (
          <div>
            {loadingAnalytics || !analytics ? (
              <div className="bg-white rounded-3xl shadow-md border border-gray-100 h-40 flex items-center justify-center gap-3 text-gray-400">
                <Loader2 className="animate-spin" size={20}/><span className="text-sm">Loading analytics...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  { title: 'Issues by Status',   data: analytics.byStatus,   barColor: 'bg-blue-500' },
                  { title: 'Issues by Priority', data: analytics.byPriority,
                    barColors: { Critical:'bg-red-500', High:'bg-orange-400', Medium:'bg-yellow-400', Low:'bg-green-400' } },
                  { title: 'Issues by Category', data: analytics.byCategory, barColor: 'bg-indigo-500' },
                ].map(panel => (
                  <div key={panel.title} className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
                    <h4 className="text-sm font-bold text-gray-800 mb-4">{panel.title}</h4>
                    <div className="space-y-3">
                      {Object.entries(panel.data).map(([key, count]) => (
                        <div key={key}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-600 truncate max-w-[140px]">{key}</span>
                            <span className="font-bold text-gray-900">{count}</span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${panel.barColors?.[key] || panel.barColor}`}
                              style={{ width: `${Math.max(4, (count / analytics.totals.issues) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
