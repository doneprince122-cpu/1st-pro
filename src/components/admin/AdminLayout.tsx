import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, BookOpen, Users, CreditCard, 
  FileText, Settings, LogOut, ChevronRight, Menu, X, ShieldCheck
} from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const menuItems = [
    { icon: <LayoutDashboard className="h-5 w-5" />, label: 'Overview', path: '/admin' },
    { icon: <BookOpen className="h-5 w-5" />, label: 'Courses', path: '/admin/courses' },
    { icon: <Users className="h-5 w-5" />, label: 'Students', path: '/admin/students' },
    { icon: <CreditCard className="h-5 w-5" />, label: 'Orders', path: '/admin/orders' },
    { icon: <FileText className="h-5 w-5" />, label: 'Blog CMS', path: '/admin/blog' },
    { icon: <Settings className="h-5 w-5" />, label: 'Settings', path: '/admin/settings' },
  ];

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  return (
    <div className="flex h-screen bg-zinc-50 overflow-hidden perspective-container">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 88 }}
        className="bg-zinc-900 text-white flex flex-col z-50 shadow-2xl preserve-3d"
      >
        <div className="p-8 flex items-center justify-between">
          <AnimatePresence mode="wait">
            {isSidebarOpen ? (
              <motion.div 
                key="logo-open"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center space-x-3"
              >
                <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
                  <ShieldCheck className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-black tracking-tighter">Lumina <span className="text-indigo-400">Admin</span></span>
              </motion.div>
            ) : (
              <motion.div 
                key="logo-closed"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="mx-auto bg-indigo-600 p-2 rounded-xl"
              >
                <ShieldCheck className="h-6 w-6 text-white" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-grow mt-10 px-4 space-y-3">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center space-x-4 px-5 py-4 rounded-2xl transition-all group relative preserve-3d",
                location.pathname === item.path 
                  ? "bg-indigo-600 text-white shadow-xl shadow-indigo-500/20 translate-x-2" 
                  : "text-zinc-500 hover:bg-zinc-800 hover:text-white"
              )}
            >
              <motion.div 
                whileHover={{ rotate: 10, scale: 1.1 }}
                className="flex-shrink-0"
              >
                {item.icon}
              </motion.div>
              {isSidebarOpen && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-black text-xs uppercase tracking-[0.2em]"
                >
                  {item.label}
                </motion.span>
              )}
              {isSidebarOpen && location.pathname === item.path && (
                <motion.div 
                  layoutId="active-nav"
                  className="ml-auto"
                >
                  <ChevronRight className="h-4 w-4" />
                </motion.div>
              )}
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-zinc-800">
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center space-x-4 px-5 py-4 w-full rounded-2xl text-zinc-500 hover:bg-red-600 hover:text-white transition-all group",
              !isSidebarOpen && "justify-center"
            )}
          >
            <LogOut className="h-5 w-5 group-hover:rotate-12 transition-transform" />
            {isSidebarOpen && <span className="font-black text-xs uppercase tracking-[0.2em]">Logout</span>}
          </button>
        </div>

        {/* Toggle Button */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
          className="absolute -right-4 top-10 bg-zinc-900 border border-zinc-800 text-white p-2 rounded-full shadow-xl hover:bg-indigo-600 transition-colors z-50"
        >
          {isSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-grow overflow-y-auto bg-grid relative">
        <AnimatePresence mode="wait">
          <motion.div 
            key={location.pathname}
            initial={{ opacity: 0, y: 20, rotateX: 2 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: -20, rotateX: -2 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="p-8 lg:p-16 max-w-7xl mx-auto preserve-3d"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
