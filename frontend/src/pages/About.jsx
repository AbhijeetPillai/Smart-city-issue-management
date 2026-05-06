import { PageHeroBanner } from '../components/Layout/PageShell';
import { CheckCircle2, Users, Building2, Clock } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen bg-white">
      <PageHeroBanner title="About Smart City" subtitle="Building a cleaner, safer, and smarter city — together." />

      <div className="relative z-10 -mt-10 max-w-4xl mx-auto px-4 pb-16">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 mb-6">
          <h2 className="text-xl font-extrabold text-gray-900 mb-3">Our Mission</h2>
          <p className="text-gray-600 leading-relaxed">
            The Smart City Reporting System empowers citizens to report civic issues directly to the relevant
            city departments. From potholes to broken streetlights, every report is tracked, prioritised,
            and resolved — transparently and efficiently.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { icon: <CheckCircle2 size={28} className="text-green-500"/>, value: '10,000+', label: 'Issues Resolved' },
            { icon: <Clock size={28} className="text-blue-500"/>,         value: '48 hrs',  label: 'Avg. Resolution' },
            { icon: <Users size={28} className="text-indigo-500"/>,       value: '5,000+',  label: 'Active Citizens' },
            { icon: <Building2 size={28} className="text-teal-500"/>,     value: '25+',     label: 'Departments' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 text-center">
              <div className="flex justify-center mb-2">{s.icon}</div>
              <p className="text-2xl font-extrabold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
          <h2 className="text-xl font-extrabold text-gray-900 mb-3">How It Works</h2>
          <ol className="space-y-4">
            {[
              { step: '1', title: 'Register & Sign In', desc: 'Create a free account to start submitting reports.' },
              { step: '2', title: 'Report an Issue',    desc: 'Fill in the details, pin the location on the map, and optionally attach a photo.' },
              { step: '3', title: 'Track Progress',     desc: 'Follow your report through Submitted → Verified → In Progress → Resolved.' },
              { step: '4', title: 'City Acts',          desc: 'The relevant department receives the report and resolves it within the SLA.' },
            ].map(item => (
              <li key={item.step} className="flex gap-4 items-start">
                <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm shrink-0">{item.step}</div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
