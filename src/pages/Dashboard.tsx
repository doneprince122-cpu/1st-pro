import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { 
  BookOpen, Clock, Award, PlayCircle, Star, 
  TrendingUp, Calendar, Loader2, ChevronRight 
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Dashboard({ user }: { user: any }) {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnrollments = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const q = query(collection(db, 'enrollments'), where('userId', '==', user.uid));
        const snapshot = await getDocs(q);
        const data = await Promise.all(snapshot.docs.map(async (eDoc) => {
          const courseDoc = await getDoc(doc(db, 'courses', eDoc.data().courseId));
          return {
            id: eDoc.id,
            ...eDoc.data(),
            course: { id: courseDoc.id, ...courseDoc.data() }
          };
        }));
        setEnrollments(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollments();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-black text-zinc-900 tracking-tight mb-2">Welcome back, {user.name}!</h1>
        <p className="text-zinc-500">Track your progress and continue your learning journey.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {[
          { icon: <BookOpen className="h-6 w-6 text-indigo-600" />, label: "Courses Enrolled", value: enrollments.length },
          { icon: <TrendingUp className="h-6 w-6 text-emerald-600" />, label: "Average Progress", value: `${Math.round(enrollments.reduce((acc, e) => acc + (e.progress || 0), 0) / (enrollments.length || 1))}%` },
          { icon: <Award className="h-6 w-6 text-amber-600" />, label: "Certificates Earned", value: enrollments.filter(e => e.status === 'completed').length }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm flex items-center space-x-6">
            <div className="bg-zinc-50 p-4 rounded-2xl">{stat.icon}</div>
            <div>
              <p className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-3xl font-black text-zinc-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Enrolled Courses */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-zinc-900 tracking-tight">My Courses</h2>
            <Link to="/courses" className="text-indigo-600 font-bold text-sm hover:underline">Browse More</Link>
          </div>

          {enrollments.length > 0 ? (
            <div className="space-y-6">
              {enrollments.map((enrollment) => (
                <motion.div 
                  key={enrollment.id}
                  whileHover={{ x: 5 }}
                  className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-center gap-8"
                >
                  <div className="w-full md:w-48 aspect-video rounded-2xl overflow-hidden flex-shrink-0">
                    <img 
                      src={enrollment.course.thumbnail} 
                      alt={enrollment.course.title} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-grow w-full">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-black text-zinc-900 mb-1 leading-tight">{enrollment.course.title}</h3>
                        <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Instructor: Alex Johnson</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        enrollment.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                      }`}>
                        {enrollment.status}
                      </span>
                    </div>
                    
                    <div className="mb-6">
                      <div className="flex justify-between text-xs font-bold text-zinc-500 mb-2">
                        <span>Progress</span>
                        <span>{enrollment.progress}%</span>
                      </div>
                      <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${enrollment.progress}%` }}
                          transition={{ duration: 1 }}
                          className="bg-indigo-600 h-full rounded-full"
                        />
                      </div>
                    </div>

                    <Link 
                      to={`/courses/${enrollment.courseId}`}
                      className="inline-flex items-center text-indigo-600 font-black text-sm group"
                    >
                      {enrollment.progress > 0 ? 'Continue Learning' : 'Start Learning'}
                      <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-zinc-200 p-12 text-center">
              <div className="bg-zinc-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <BookOpen className="h-8 w-8 text-zinc-300" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-2">No courses enrolled yet</h3>
              <p className="text-zinc-500 mb-8">Start your learning journey by browsing our catalog.</p>
              <Link 
                to="/courses"
                className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 inline-block"
              >
                Browse Courses
              </Link>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <div className="bg-zinc-900 rounded-3xl p-8 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-xl font-black mb-4">Upgrade to Pro</h3>
              <p className="text-zinc-400 text-sm mb-8 leading-relaxed">
                Get unlimited access to all 25,000+ courses, offline viewing, and priority support.
              </p>
              <button className="w-full bg-white text-zinc-900 py-4 rounded-2xl font-black text-sm hover:bg-zinc-100 transition-all active:scale-95">
                Go Pro Now
              </button>
            </div>
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-600 rounded-full blur-3xl opacity-50"></div>
          </div>

          <div className="bg-white rounded-3xl border border-zinc-200 p-8">
            <h3 className="text-sm font-black text-zinc-400 uppercase tracking-widest mb-6">Recent Activity</h3>
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-start space-x-4">
                  <div className="bg-indigo-50 p-2 rounded-lg">
                    <PlayCircle className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900 leading-tight mb-1">Watched "Introduction to React"</p>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">2 hours ago</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
