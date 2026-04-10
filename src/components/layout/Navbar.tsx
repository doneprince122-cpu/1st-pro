import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { BookOpen, User, LogOut, Menu, X, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar({ user }: { user: any }) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-xl border-b border-zinc-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <motion.div 
                whileHover={{ rotate: 12, scale: 1.1 }}
                className="bg-zinc-900 p-2 rounded-xl shadow-lg group-hover:bg-indigo-600 transition-colors"
              >
                <BookOpen className="h-6 w-6 text-white" />
              </motion.div>
              <span className="text-2xl font-black tracking-tighter text-zinc-900 group-hover:text-indigo-600 transition-colors">Lumina</span>
            </Link>
            <div className="hidden md:ml-12 md:flex md:space-x-8">
              <Link to="/courses" className="text-sm font-black text-zinc-400 hover:text-zinc-900 uppercase tracking-widest transition-colors relative group">
                Courses
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all group-hover:w-full"></span>
              </Link>
              <Link to="/pricing" className="text-sm font-black text-zinc-400 hover:text-zinc-900 uppercase tracking-widest transition-colors relative group">
                Pricing
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all group-hover:w-full"></span>
              </Link>
            </div>
          </div>

          <div className="hidden md:flex md:items-center md:space-x-6">
            {user ? (
              <div className="flex items-center space-x-6">
                {(user.role === 'admin' || user.email === 'doneprince122@gmail.com') && (
                  <Link to="/admin" className="flex items-center space-x-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-100 transition-all">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link to="/dashboard" className="flex items-center space-x-2 text-sm font-black text-zinc-400 hover:text-zinc-900 uppercase tracking-widest transition-colors">
                  <User className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 text-sm font-black text-zinc-400 hover:text-red-600 uppercase tracking-widest transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-6">
                <Link to="/auth" className="text-sm font-black text-zinc-400 hover:text-zinc-900 uppercase tracking-widest transition-colors">Login</Link>
                <Link
                  to="/auth?mode=signup"
                  className="bg-zinc-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl active:scale-95 flex items-center space-x-2 group"
                >
                  <span>Get Started</span>
                  <Sparkles className="h-3 w-3 group-hover:animate-pulse" />
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-zinc-900 p-2"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-zinc-100 overflow-hidden"
          >
            <div className="px-6 pt-4 pb-8 space-y-4">
              <Link to="/courses" className="block text-lg font-black text-zinc-900 uppercase tracking-widest">Courses</Link>
              <Link to="/pricing" className="block text-lg font-black text-zinc-900 uppercase tracking-widest">Pricing</Link>
              {user ? (
                <>
                  <Link to="/dashboard" className="block text-lg font-black text-zinc-900 uppercase tracking-widest">Dashboard</Link>
                  <button onClick={handleLogout} className="block w-full text-left text-lg font-black text-red-600 uppercase tracking-widest">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/auth" className="block text-lg font-black text-zinc-900 uppercase tracking-widest">Login</Link>
                  <Link to="/auth?mode=signup" className="block text-lg font-black text-indigo-600 uppercase tracking-widest">Get Started</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
