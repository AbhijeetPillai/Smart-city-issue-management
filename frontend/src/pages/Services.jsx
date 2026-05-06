import { useAppStore } from '../store/useAppStore';
import { useNavigate } from 'react-router-dom';
import { PageHeroBanner } from '../components/Layout/PageShell';
import { MapPin, ClipboardList, Map, Phone, ShieldCheck, Bell } from 'lucide-react';

const SERVICES = [
  { icon: <MapPin size={32} className="text-red-500"/>,       bg: 'bg-red-50',     title: 'Report an Issue',       desc: 'Submit civic complaints with location, photo, and priority. Reports go directly to the relevant city department.', action: 'report' },
  { icon: <ClipboardList size={32} className="text-blue-500"/>, bg: 'bg-blue-50',  title: 'Track Your Complaint',  desc: 'Monitor the real-time status of every report you\'ve submitted — from Submitted to Resolved.', action: 'track' },
  { icon: <Map size={32} className="text-green-500"/>,         bg: 'bg-green-50',  title: 'City Issue Map',        desc: 'View all reported issues on an interactive map. Filter by category, priority, or status.', action: 'map' },
  { icon: <Phone size={32} className="text-orange-500"/>,      bg: 'bg-orange-50', title: 'Emergency Contacts',    desc: 'Quick access to police, fire, ambulance, and city helpline numbers.', action: 'emergency' },
  { icon: <ShieldCheck size={32} className="text-purple-500"/>, bg: 'bg-purple-50', title: 'Admin Dashboard',      desc: 'City administrators can manage, assign, and resolve reports through a Kanban workflow board.', action: 'admin' },
  { icon: <Bell size={32} className="text-teal-500"/>,         bg: 'bg-teal-50',   title: 'Status Notifications',  desc: 'Get notified when your report status changes — from verification to resolution.', action: null },
];

export default function Services() {
  const { openReportModal, user } = useAppStore();
  const navigate = useNavigate();

  const handleAction = (action) => {
    if (action === 'report')    openReportModal();
    else if (action === 'track') navigate(user ? '/my-reports' : '/login');
    else if (action === 'map')   navigate('/');
    else if (action === 'admin') navigate(user?.role === 'admin' ? '/admin' : '/login');
  };

  return (
    <div className="min-h-screen bg-white">
      <PageHeroBanner title="Our Services" subtitle="Everything you need to report, track, and resolve civic issues in your city." />

      <div className="relative z-10 -mt-10 max-w-5xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES.map((s, i) => (
            <div key={i}
              onClick={() => s.action && handleAction(s.action)}
              className={`bg-white rounded-2xl shadow-md border border-gray-100 p-6 flex flex-col gap-4 ${s.action ? 'cursor-pointer hover:shadow-lg hover:-translate-y-0.5' : ''} transition-all`}>
              <div className={`p-3 rounded-xl w-fit ${s.bg}`}>{s.icon}</div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">{s.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
              </div>
              {s.action && (
                <span className="text-xs font-semibold text-blue-600 mt-auto">Learn more →</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
