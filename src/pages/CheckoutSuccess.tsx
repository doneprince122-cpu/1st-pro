import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { CheckCircle, ArrowRight, Loader2, PartyPopper } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export default function CheckoutSuccess({ user }: { user: any }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(true);
  
  const sessionId = searchParams.get('session_id');
  const courseId = searchParams.get('course_id');
  const amount = searchParams.get('amount');

  useEffect(() => {
    const processSuccess = async () => {
      if (!user || !courseId || !sessionId) {
        setProcessing(false);
        return;
      }

      try {
        // 1. Create Payment Record
        await setDoc(doc(db, 'payments', sessionId), {
          userId: user.uid,
          courseId: courseId,
          amount: parseInt(amount || '0'),
          status: 'succeeded',
          stripeSessionId: sessionId,
          createdAt: serverTimestamp()
        });

        // 2. Create Enrollment
        await setDoc(doc(db, 'enrollments', `${user.uid}_${courseId}`), {
          userId: user.uid,
          courseId: courseId,
          status: 'active',
          progress: 0,
          enrolledAt: serverTimestamp()
        });

        toast.success('Payment successful! You are now enrolled.');
      } catch (error) {
        console.error(error);
        toast.error('Failed to process enrollment. Please contact support.');
      } finally {
        setProcessing(false);
      }
    };

    processSuccess();
  }, [user, courseId, sessionId, amount]);

  if (processing) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-4 bg-zinc-50">
        <Loader2 className="h-12 w-12 text-indigo-600 animate-spin mb-4" />
        <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">Confirming your purchase...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-zinc-50">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white p-12 rounded-3xl shadow-2xl shadow-zinc-200/50 border border-zinc-100 text-center"
      >
        <div className="inline-flex items-center justify-center p-4 bg-emerald-50 rounded-full mb-8">
          <PartyPopper className="h-12 w-12 text-emerald-600" />
        </div>
        <h1 className="text-3xl font-black text-zinc-900 mb-4 tracking-tight">Payment Successful!</h1>
        <p className="text-zinc-500 mb-12 leading-relaxed">
          Thank you for your purchase. You now have full access to the course and all its materials.
        </p>
        
        <div className="space-y-4">
          <Link
            to={`/courses/${courseId}`}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center group active:scale-95"
          >
            Start Learning
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/dashboard"
            className="w-full bg-white text-zinc-900 py-4 rounded-2xl font-bold text-lg border border-zinc-200 hover:bg-zinc-50 transition-all flex items-center justify-center"
          >
            Go to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
