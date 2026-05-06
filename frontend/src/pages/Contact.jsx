import { useState } from 'react';
import { PageHeroBanner } from '../components/Layout/PageShell';
import { Phone, Mail, MapPin, Clock, Send, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';

const EMERGENCY = [
  { label: 'Police',        number: '100', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { label: 'Fire Brigade',  number: '101', color: 'bg-red-50 text-red-700 border-red-200' },
  { label: 'Ambulance',     number: '102', color: 'bg-green-50 text-green-700 border-green-200' },
  { label: 'City Helpline', number: '1800-XXX-XXXX', color: 'bg-orange-50 text-orange-700 border-orange-200' },
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate send
    await new Promise(r => setTimeout(r, 1000));
    setLoading(false);
    toast.success('Message sent! We\'ll get back to you within 24 hours.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  const inp = "w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition";

  return (
    <div className="min-h-screen bg-white">
      <PageHeroBanner title="Contact Us" subtitle="Get in touch with the Smart City team or access emergency helplines." />

      <div className="relative z-10 -mt-10 max-w-5xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Contact form */}
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
            <h2 className="text-lg font-extrabold text-gray-900 mb-5">Send a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Name</label>
                  <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className={inp} placeholder="Your name"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                  <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} className={inp} placeholder="you@example.com"/>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject</label>
                <input type="text" required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className={inp} placeholder="How can we help?"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message</label>
                <textarea rows={4} required value={form.message} onChange={e => setForm({...form, message: e.target.value})} className={inp + ' resize-none'} placeholder="Describe your query..."/>
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl disabled:opacity-50 transition flex items-center justify-center gap-2">
                {loading ? <><Loader2 size={16} className="animate-spin"/> Sending...</> : <><Send size={15}/> Send Message</>}
              </button>
            </form>
          </div>

          {/* Info + emergency */}
          <div className="flex flex-col gap-5">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6">
              <h2 className="text-lg font-extrabold text-gray-900 mb-4">Contact Info</h2>
              <div className="space-y-3">
                {[
                  { icon: <Mail size={16} className="text-blue-500"/>,  text: 'support@smartcity.gov' },
                  { icon: <Phone size={16} className="text-green-500"/>, text: '+91 1800-SMART-CITY' },
                  { icon: <MapPin size={16} className="text-red-500"/>,  text: 'City Hall, Sector 17, Chandigarh' },
                  { icon: <Clock size={16} className="text-orange-500"/>,text: 'Mon–Sat, 9 AM – 6 PM' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-gray-600">
                    {item.icon}
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6">
              <h2 className="text-lg font-extrabold text-gray-900 mb-4">Emergency Contacts</h2>
              <div className="grid grid-cols-2 gap-3">
                {EMERGENCY.map(e => (
                  <a key={e.label} href={`tel:${e.number}`}
                    className={`flex flex-col items-center p-4 rounded-2xl border font-semibold text-center hover:scale-105 transition-transform ${e.color}`}>
                    <Phone size={20} className="mb-1"/>
                    <span className="text-xs">{e.label}</span>
                    <span className="text-lg font-extrabold">{e.number}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
