import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from './lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

// Pages
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import CourseDetail from './pages/CourseDetail';
import LessonPlayer from './pages/LessonPlayer';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import CheckoutSuccess from './pages/CheckoutSuccess';

// Admin Pages
import AdminOverview from './pages/admin/AdminOverview';
import AdminCourses from './pages/admin/AdminCourses';
import AdminStudents from './pages/admin/AdminStudents';
import AdminOrders from './pages/admin/AdminOrders';
import BlogCMS from './pages/admin/BlogCMS';
import CourseEditor from './pages/admin/CourseEditor';
import AdminLayout from './components/admin/AdminLayout';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

function AdminRoute({ user, children }: { user: any, children: React.ReactNode }) {
  const isAdmin = user?.role === 'admin' || user?.email === 'doneprince122@gmail.com';
  
  if (!user || !isAdmin) {
    return <Navigate to="/auth" />;
  }
  return <AdminLayout>{children}</AdminLayout>;
}

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function AppRoutes({ user }: { user: any }) {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 font-sans overflow-x-hidden">
      {!isAdminPath && <Navbar user={user} />}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div 
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Routes location={location}>
              <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
              <Route path="/courses" element={<PageWrapper><Catalog /></PageWrapper>} />
              <Route path="/courses/:courseId" element={<PageWrapper><CourseDetail user={user} /></PageWrapper>} />
              <Route path="/courses/:courseId/lessons/:lessonId" element={user ? <PageWrapper><LessonPlayer user={user} /></PageWrapper> : <Navigate to="/auth" />} />
              <Route path="/auth" element={!user ? <PageWrapper><Auth /></PageWrapper> : <Navigate to="/dashboard" />} />
              <Route path="/dashboard/*" element={user ? <PageWrapper><Dashboard user={user} /></PageWrapper> : <Navigate to="/auth" />} />
              <Route path="/checkout/success" element={<PageWrapper><CheckoutSuccess user={user} /></PageWrapper>} />

              {/* Admin Routes */}
              <Route path="/admin" element={<AdminRoute user={user}><AdminOverview /></AdminRoute>} />
              <Route path="/admin/courses" element={<AdminRoute user={user}><AdminCourses /></AdminRoute>} />
              <Route path="/admin/courses/new" element={<AdminRoute user={user}><CourseEditor /></AdminRoute>} />
              <Route path="/admin/courses/:courseId/edit" element={<AdminRoute user={user}><CourseEditor /></AdminRoute>} />
              <Route path="/admin/students" element={<AdminRoute user={user}><AdminStudents /></AdminRoute>} />
              <Route path="/admin/orders" element={<AdminRoute user={user}><AdminOrders /></AdminRoute>} />
              <Route path="/admin/blog" element={<AdminRoute user={user}><BlogCMS /></AdminRoute>} />
              <Route path="/admin/settings" element={<AdminRoute user={user}><div className="text-center py-24 text-zinc-400 font-bold uppercase tracking-widest text-xs">Site Settings Coming Soon</div></AdminRoute>} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      {!isAdminPath && <Footer />}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        setUser({ ...firebaseUser, ...userDoc.data() });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-indigo-600 border-r-transparent"></div>
          <div className="absolute inset-0 blur-xl bg-indigo-500/20 animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <AppRoutes user={user} />
      <Toaster position="top-center" richColors />
    </Router>
  );
}
