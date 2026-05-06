import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/Layout/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import MyReports from './pages/MyReports';
import About from './pages/About';
import Services from './pages/Services';
import Contact from './pages/Contact';
import ReportModal from './components/Modals/ReportModal';
import { useAppStore } from './store/useAppStore';
import { fetchCategories } from './services/api';

function AdminRoute({ children }) {
  const { user } = useAppStore();
  if (!user || user.role !== 'admin') return <Navigate to="/login" replace />;
  return children;
}

function AuthRoute({ children }) {
  const { user } = useAppStore();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { setCategories } = useAppStore();

  useEffect(() => {
    fetchCategories()
      .then(data => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white text-gray-900 font-sans">
        <Navbar />
        <Routes>
          <Route path="/"           element={<Home />} />
          <Route path="/login"      element={<Login />} />
          <Route path="/register"   element={<Register />} />
          <Route path="/about"      element={<About />} />
          <Route path="/services"   element={<Services />} />
          <Route path="/contact"    element={<Contact />} />
          <Route path="/my-reports" element={<AuthRoute><MyReports /></AuthRoute>} />
          <Route path="/admin"      element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="*"           element={<Navigate to="/" replace />} />
        </Routes>
        <ReportModal />
        <ToastContainer
          position="top-right"
          autoClose={3500}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="light"
        />
      </div>
    </BrowserRouter>
  );
}
