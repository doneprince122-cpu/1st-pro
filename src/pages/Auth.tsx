import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { BookOpen, Mail, Lock, User, ArrowRight, Loader2, Chrome } from 'lucide-react';
import { motion } from 'motion/react';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'login';
  const isLogin = mode === 'login';
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          name: user.displayName,
          email: user.email,
          role: 'student',
          createdAt: serverTimestamp()
        });
      }

      const userData = userDoc.data() || { role: 'student' };
      toast.success('Signed in with Google!');
      
      if (userData.role === 'admin' || user.email === 'doneprince122@gmail.com') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
        const userData = userDoc.data();
        
        toast.success('Welcome back!');
        if (userData?.role === 'admin' || userCredential.user.email === 'doneprince122@gmail.com') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;

        await updateProfile(user, { displayName: formData.name });
        
        // Create user document in Firestore
        await setDoc(doc(db, 'users', user.uid), {
          name: formData.name,
          email: formData.email,
          role: 'student',
          createdAt: serverTimestamp()
        });

        toast.success('Account created successfully!');
      }
      navigate('/dashboard');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-6 bg-grid perspective-container relative overflow-hidden">
      {/* Background elements */}
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute -top-48 -left-48 w-96 h-96 bg-indigo-100 rounded-[60px] blur-3xl opacity-30 -z-10"
      />
      <motion.div 
        animate={{ rotate: -360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute -bottom-48 -right-48 w-[500px] h-[500px] bg-blue-100 rounded-full blur-3xl opacity-20 -z-10"
      />

      <motion.div 
        initial={{ opacity: 0, y: 40, rotateX: 10 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-md w-full preserve-3d"
      >
        <div className="glass-card p-10 rounded-[40px] shadow-2xl border-2 border-white/50 preserve-3d">
          <div className="text-center mb-10">
            <motion.div 
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.8 }}
              className="inline-flex items-center justify-center p-4 bg-zinc-900 rounded-2xl mb-6 shadow-2xl"
            >
              <BookOpen className="h-8 w-8 text-white" />
            </motion.div>
            <h1 className="text-4xl font-black text-zinc-900 mb-3 tracking-tighter">
              {isLogin ? 'Welcome Back.' : 'Join Lumina.'}
            </h1>
            <p className="text-zinc-500 font-medium">
              {isLogin ? 'Continue your evolution.' : 'Start your journey today.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 group-focus-within:text-indigo-600 transition-colors" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="John Doe"
                    className="w-full pl-14 pr-6 py-4 bg-white/50 border-2 border-zinc-100 rounded-2xl focus:outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-sm"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 group-focus-within:text-indigo-600 transition-colors" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full pl-14 pr-6 py-4 bg-white/50 border-2 border-zinc-100 rounded-2xl focus:outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Password</label>
                {isLogin && (
                  <button type="button" className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline">
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 group-focus-within:text-indigo-600 transition-colors" />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-14 pr-6 py-4 bg-white/50 border-2 border-zinc-100 rounded-2xl focus:outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-900 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] hover:bg-indigo-600 transition-all shadow-xl active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed group brutal-shadow-hover"
            >
              {loading ? (
                <Loader2 className="h-6 w-6 animate-spin mx-auto" />
              ) : (
                <div className="flex items-center justify-center">
                  <span>{isLogin ? 'Authenticate' : 'Initialize'}</span>
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </button>
          </form>

          <div className="mt-8">
            <div className="relative mb-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-100"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-white/80 px-4 text-zinc-400 font-black tracking-[0.3em]">Protocol</span>
              </div>
            </div>

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full bg-white border-2 border-zinc-100 text-zinc-900 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-zinc-50 transition-all flex items-center justify-center disabled:opacity-70 active:scale-95 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5"
            >
              <Chrome className="h-5 w-5 mr-3 text-red-500" />
              Sign in with Google
            </button>
          </div>

          <div className="mt-10 pt-8 border-t border-zinc-100 text-center">
            <p className="text-zinc-400 text-xs font-black uppercase tracking-widest">
              {isLogin ? "New to Lumina?" : "Already a member?"}{' '}
              <Link
                to={isLogin ? '/auth?mode=signup' : '/auth?mode=login'}
                className="text-indigo-600 hover:text-indigo-700 transition-colors"
              >
                {isLogin ? 'Register' : 'Login'}
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
