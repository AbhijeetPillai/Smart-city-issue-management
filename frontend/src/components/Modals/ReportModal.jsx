import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import {
  X, MapPin, CheckCircle2, Loader2, ImagePlus, XCircle,
  AlertCircle, Navigation, Search, ChevronRight, Flag
} from 'lucide-react';
import { submitIssue, fetchCategories } from '../../services/api';
import IssueMap from '../Map/IssueMap';
import { toast } from 'react-toastify';

/* ── Geocoding (Nominatim, free) ── */
async function reverseGeocode(lat, lng) {
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      { headers: { 'Accept-Language': 'en', 'User-Agent': 'CivicPulse/1.0' } }
    );
    return (await r.json()).display_name || '';
  } catch { return ''; }
}

async function forwardGeocode(q) {
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5`,
      { headers: { 'Accept-Language': 'en', 'User-Agent': 'CivicPulse/1.0' } }
    );
    return await r.json();
  } catch { return []; }
}

/* ── Shared styles ── */
const DI = "w-full px-4 py-3 rounded-xl bg-[#0d1526] border border-white/10 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition";
const DL = "block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5";

/* ── Priority config ── */
const PRIORITIES = [
  { p: 'Low',      color: 'text-sky-400',    border: 'border-sky-500',    bg: 'bg-sky-500/15' },
  { p: 'Medium',   color: 'text-yellow-400', border: 'border-yellow-500', bg: 'bg-yellow-500/15' },
  { p: 'High',     color: 'text-orange-400', border: 'border-orange-500', bg: 'bg-orange-500/15' },
  { p: 'Critical', color: 'text-red-400',    border: 'border-red-500',    bg: 'bg-red-500/15' },
];

/* ── Step 2: Location ── */
function LocationStep({ formData, setFormData, onBack, onSubmit, loading }) {
  const [addr, setAddr] = useState(formData.address || '');
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const debRef = useRef(null);

  const handleMapClick = async (ll) => {
    setFormData(p => ({ ...p, lat: ll.lat, lng: ll.lng }));
    const a = await reverseGeocode(ll.lat, ll.lng);
    setAddr(a);
    setFormData(p => ({ ...p, lat: ll.lat, lng: ll.lng, address: a }));
    setSuggestions([]);
  };

  const handleAddrChange = (val) => {
    setAddr(val);
    setFormData(p => ({ ...p, address: val }));
    clearTimeout(debRef.current);
    if (val.length < 3) { setSuggestions([]); return; }
    debRef.current = setTimeout(async () => {
      setSearching(true);
      setSuggestions(await forwardGeocode(val));
      setSearching(false);
    }, 500);
  };

  const pickSuggestion = (s) => {
    const lat = parseFloat(s.lat), lng = parseFloat(s.lon);
    setFormData(p => ({ ...p, lat, lng, address: s.display_name }));
    setAddr(s.display_name);
    setSuggestions([]);
  };

  const handleGps = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported.'); return; }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const a = await reverseGeocode(coords.latitude, coords.longitude);
        setFormData(p => ({ ...p, lat: coords.latitude, lng: coords.longitude, address: a }));
        setAddr(a); setSuggestions([]); setGpsLoading(false);
        toast.success('Location detected!');
      },
      () => { toast.error('Could not get location. Allow location access.'); setGpsLoading(false); },
      { timeout: 8000 }
    );
  };

  return (
    <div className="space-y-4">
      {/* GPS */}
      <button type="button" onClick={handleGps} disabled={gpsLoading}
        className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl border-2 border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 font-semibold text-sm transition disabled:opacity-50">
        {gpsLoading
          ? <><Loader2 size={15} className="animate-spin"/> Detecting location...</>
          : <><Navigation size={15}/> Use My Current Location</>}
      </button>

      {/* Map */}
      <div className="h-[240px] rounded-xl overflow-hidden border border-white/10 shadow-inner">
        <IssueMap
          issues={formData.lat ? [{ ...formData, id: 'preview', status: 'Submitted', priority: formData.priority || 'Low' }] : []}
          isSelecting={true}
          onLocationSelect={handleMapClick}
          userLat={formData.lat}
          userLng={formData.lng}
        />
      </div>

      {formData.lat && (
        <div className="flex items-center justify-center gap-2 text-xs text-green-400 font-medium">
          <CheckCircle2 size={13}/>
          Pinned at {formData.lat.toFixed(5)}, {formData.lng.toFixed(5)}
        </div>
      )}

      {/* Address search */}
      <div className="relative">
        <label className={DL}>Street Address <span className="text-gray-600 normal-case font-normal">(type to search or click map)</span></label>
        <div className="relative">
          <input type="text" value={addr} onChange={e => handleAddrChange(e.target.value)}
            className={DI + ' pr-9'} placeholder="e.g. 123 Oak Avenue, Chandigarh"/>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
            {searching ? <Loader2 size={13} className="animate-spin"/> : <Search size={13}/>}
          </div>
        </div>
        {suggestions.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-[#0d1526] border border-white/15 rounded-xl overflow-hidden shadow-2xl max-h-48 overflow-y-auto">
            {suggestions.map((s, i) => (
              <button key={i} type="button" onClick={() => pickSuggestion(s)}
                className="w-full text-left px-4 py-2.5 text-xs text-gray-300 hover:bg-white/10 transition border-b border-white/5 last:border-0 flex items-start gap-2">
                <MapPin size={11} className="text-blue-400 shrink-0 mt-0.5"/>
                <span className="line-clamp-1">{s.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        <button onClick={onBack}
          className="px-5 py-3 font-semibold rounded-xl bg-white/8 hover:bg-white/15 text-gray-300 transition text-sm border border-white/10">
          Back
        </button>
        <button onClick={onSubmit} disabled={!formData.lat || loading}
          className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl disabled:opacity-30 disabled:cursor-not-allowed transition text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-900/50">
          {loading ? <><Loader2 size={16} className="animate-spin"/> Submitting...</> : 'Submit Report'}
        </button>
      </div>
    </div>
  );
}

/* ── Main modal ── */
export default function ReportModal() {
  const { isReportModalOpen, closeReportModal, addIssue, user, categories, setCategories } = useAppStore();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [formData, setFormData] = useState({
    title: '', description: '', category_id: '', priority: 'Low',
    lat: null, lng: null, address: '',
  });

  useEffect(() => {
    if (isReportModalOpen && categories.length === 0) {
      fetchCategories().then(d => setCategories(d.categories || [])).catch(() => {});
    }
  }, [isReportModalOpen]);

  if (!isReportModalOpen) return null;

  /* ── Not logged in ── */
  if (!user) {
    return (
      <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={closeReportModal}/>
        <div className="relative w-full max-w-sm bg-[#111827] rounded-3xl shadow-2xl p-8 text-center border border-white/10">
          <div className="w-16 h-16 bg-orange-500/15 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-orange-400"/>
          </div>
          <h2 className="text-lg font-bold text-white mb-2">Sign in to report an issue</h2>
          <p className="text-sm text-gray-400 mb-6">You need an account to submit reports. It only takes a minute.</p>
          <div className="flex gap-3">
            <button onClick={closeReportModal}
              className="flex-1 py-2.5 rounded-xl bg-white/10 text-gray-300 font-semibold text-sm hover:bg-white/15 transition border border-white/10">
              Cancel
            </button>
            <button onClick={() => { closeReportModal(); navigate('/login'); }}
              className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition shadow-lg shadow-orange-900/40">
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleClose = () => {
    closeReportModal();
    setTimeout(() => {
      setStep(1); setSubmitted(false); setError(null);
      setImageFile(null); setImagePreview(null);
      setFormData({ title:'', description:'', category_id:'', priority:'Low', lat:null, lng:null, address:'' });
    }, 300);
  };

  const handleSubmit = async () => {
    setLoading(true); setError(null);
    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([k, v]) => { if (v !== null && v !== '') fd.append(k, v); });
      if (imageFile) fd.append('image', imageFile);
      const { issue } = await submitIssue(fd);
      addIssue(issue);
      setSubmitted(true);
      toast.success('Report submitted successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const cats = categories?.length > 0 ? categories : [];
  const canProceed = formData.title.length >= 5 && formData.description.length >= 10 && formData.category_id;

  return (
    <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={handleClose}/>

      <div className="relative w-full max-w-xl bg-[#111827] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] border border-white/10">

        {/* ── Header ── */}
        <div className="px-6 py-4 flex items-center justify-between shrink-0 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/50">
              <Flag size={15} className="text-white"/>
            </div>
            <div>
              <h2 className="text-sm font-bold text-white leading-tight">Submit a Report</h2>
              {!submitted && (
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Step {step} of 2 — {step === 1 ? 'Issue Details' : 'Pin Location'}
                </p>
              )}
            </div>
          </div>
          <button onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-full text-gray-500 hover:text-white transition">
            <X size={16}/>
          </button>
        </div>

        {/* ── Step indicator ── */}
        {!submitted && (
          <div className="px-6 py-3 flex items-center gap-2 shrink-0 bg-white/3 border-b border-white/5">
            {[
              { n: 1, label: 'Issue Details' },
              { n: 2, label: 'Pin Location' },
            ].map(({ n, label }, i) => (
              <div key={n} className="flex items-center gap-2">
                {i > 0 && <ChevronRight size={14} className="text-gray-600"/>}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  step === n
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                    : step > n
                    ? 'bg-green-500/20 text-green-400'
                    : 'text-gray-600'
                }`}>
                  {step > n
                    ? <CheckCircle2 size={12}/>
                    : <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${step === n ? 'bg-white/20' : 'bg-white/10'}`}>{n}</span>
                  }
                  {label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Body ── */}
        <div className="p-6 overflow-y-auto flex-1">

          {/* Success */}
          {submitted ? (
            <div className="flex flex-col items-center justify-center py-10 text-center gap-5">
              <div className="relative">
                <div className="w-20 h-20 bg-green-500/15 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={44} className="text-green-400"/>
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white text-xs font-bold">✓</span>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Report Submitted!</h3>
                <p className="text-sm text-gray-400 max-w-xs leading-relaxed">
                  Your report has been received. The relevant city department will review and act on it shortly.
                </p>
              </div>
              <div className="flex gap-3 w-full max-w-xs">
                <button onClick={() => { handleClose(); navigate('/my-reports'); }}
                  className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-gray-300 font-semibold text-sm transition border border-white/10">
                  View My Reports
                </button>
                <button onClick={handleClose}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition">
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-4 flex items-start gap-2.5 p-3.5 bg-red-500/15 text-red-400 rounded-xl text-sm border border-red-500/25">
                  <AlertCircle size={15} className="shrink-0 mt-0.5"/>
                  {error}
                </div>
              )}

              {step === 1 ? (
                <div className="space-y-5">
                  {/* Title */}
                  <div>
                    <label className={DL}>Issue Title <span className="text-red-400 normal-case">*</span></label>
                    <input type="text" value={formData.title}
                      onChange={e => setFormData({ ...formData, title: e.target.value })}
                      className={DI} placeholder="e.g. Large pothole on Oak Avenue"/>
                    <p className="text-[11px] text-gray-600 mt-1">{formData.title.length}/100 characters</p>
                  </div>

                  {/* Category */}
                  <div>
                    <label className={DL}>Category <span className="text-red-400 normal-case">*</span></label>
                    <select value={formData.category_id}
                      onChange={e => setFormData({ ...formData, category_id: e.target.value })}
                      className={DI + ' cursor-pointer'}>
                      <option value="" className="bg-[#111827]">Select a category...</option>
                      {cats.map(c => (
                        <option key={c.id} value={c.id} className="bg-[#111827]">{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className={DL}>Priority Level</label>
                    <div className="grid grid-cols-4 gap-2">
                      {PRIORITIES.map(({ p, color, border, bg }) => (
                        <button key={p} type="button"
                          onClick={() => setFormData({ ...formData, priority: p })}
                          className={`py-2.5 rounded-xl text-xs font-bold border-2 transition ${
                            formData.priority === p
                              ? `${border} ${bg} ${color}`
                              : 'border-white/10 text-gray-500 hover:border-white/20 hover:text-gray-400'
                          }`}>
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className={DL}>Description <span className="text-red-400 normal-case">*</span></label>
                    <textarea rows={3} value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className={DI + ' resize-none'}
                      placeholder="Describe the issue — size, severity, how long it's been there, etc."/>
                  </div>

                  {/* Photo */}
                  <div>
                    <label className={DL}>Photo <span className="text-gray-600 normal-case font-normal">(optional)</span></label>
                    <input ref={fileRef} type="file" accept="image/*"
                      onChange={e => {
                        const file = e.target.files[0];
                        if (!file) return;
                        setImageFile(file);
                        setImagePreview(URL.createObjectURL(file));
                      }}
                      className="hidden"/>
                    {imagePreview ? (
                      <div className="relative rounded-xl overflow-hidden border border-white/10 group">
                        <img src={imagePreview} alt="Preview" className="w-full h-36 object-cover"/>
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                          <button onClick={() => { setImageFile(null); setImagePreview(null); }}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 rounded-lg text-white text-xs font-semibold">
                            <XCircle size={13}/> Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button type="button" onClick={() => fileRef.current?.click()}
                        className="w-full flex flex-col items-center justify-center gap-2 py-6 border-2 border-dashed border-white/10 rounded-xl hover:border-blue-500/40 hover:bg-blue-500/5 transition text-gray-500 group">
                        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-blue-500/15 transition">
                          <ImagePlus size={20} className="text-gray-500 group-hover:text-blue-400 transition"/>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-medium text-gray-400 group-hover:text-gray-300">Click to upload a photo</p>
                          <p className="text-xs text-gray-600 mt-0.5">JPEG, PNG or WebP · Max 5MB</p>
                        </div>
                      </button>
                    )}
                  </div>

                  <button onClick={() => setStep(2)} disabled={!canProceed}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl disabled:opacity-25 disabled:cursor-not-allowed transition text-sm shadow-lg shadow-blue-900/40 flex items-center justify-center gap-2">
                    Next: Pin Location
                    <ChevronRight size={16}/>
                  </button>
                </div>
              ) : (
                <LocationStep
                  formData={formData}
                  setFormData={setFormData}
                  onBack={() => setStep(1)}
                  onSubmit={handleSubmit}
                  loading={loading}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
