import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, getDocs, query, orderBy, setDoc, serverTimestamp } from 'firebase/firestore';
import { 
  Star, Clock, Users, Globe, PlayCircle, Lock, CheckCircle, 
  ArrowRight, Loader2, Calendar, ShieldCheck, Award, BookOpen 
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

export default function CourseDetail({ user }: { user: any }) {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!courseId) return;
      setLoading(true);
      try {
        const courseDoc = await getDoc(doc(db, 'courses', courseId));
        if (!courseDoc.exists()) {
          toast.error('Course not found');
          navigate('/courses');
          return;
        }
        setCourse({ id: courseDoc.id, ...courseDoc.data() });

        // Fetch modules
        const modulesSnapshot = await getDocs(query(collection(db, `courses/${courseId}/modules`), orderBy('order')));
        const modulesData = await Promise.all(modulesSnapshot.docs.map(async (mDoc) => {
          const lessonsSnapshot = await getDocs(query(collection(db, `courses/${courseId}/modules/${mDoc.id}/lessons`), orderBy('order')));
          return {
            id: mDoc.id,
            ...mDoc.data(),
            lessons: lessonsSnapshot.docs.map(lDoc => ({ id: lDoc.id, ...lDoc.data() }))
          };
        }));
        setModules(modulesData);

        // Check enrollment
        if (user) {
          const enrollmentDoc = await getDoc(doc(db, 'enrollments', `${user.uid}_${courseId}`));
          setEnrolled(enrollmentDoc.exists());
        }
      } catch (error) {
        console.error(error);
        toast.error('Failed to load course details');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [courseId, user, navigate]);

  const handleEnroll = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (course.isFree) {
      setEnrolling(true);
      try {
        await setDoc(doc(db, 'enrollments', `${user.uid}_${courseId}`), {
          userId: user.uid,
          courseId: courseId,
          status: 'active',
          progress: 0,
          enrolledAt: serverTimestamp()
        });
        setEnrolled(true);
        toast.success('Successfully enrolled!');
      } catch (error) {
        console.error(error);
        toast.error('Enrollment failed');
      } finally {
        setEnrolling(false);
      }
    } else {
      // Handle paid course checkout
      setEnrolling(true);
      try {
        const response = await fetch('/api/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courseId,
            userId: user.uid,
            amount: course.price
          })
        });
        const session = await response.json();
        // Simulate redirect to Stripe
        window.location.href = session.url;
      } catch (error) {
        console.error(error);
        toast.error('Checkout failed');
        setEnrolling(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="bg-zinc-900 text-white py-16 lg:py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-center">
            <div className="lg:col-span-8">
              <div className="flex items-center space-x-4 mb-6">
                <span className="bg-indigo-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                  {course.isFree ? 'Free Course' : 'Premium Course'}
                </span>
                <div className="flex items-center text-yellow-400">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="ml-1 text-sm font-bold">4.9 (2.5k reviews)</span>
                </div>
              </div>
              <h1 className="text-4xl lg:text-6xl font-extrabold mb-6 leading-tight tracking-tight">
                {course.title}
              </h1>
              <p className="text-xl text-zinc-400 mb-8 leading-relaxed max-w-3xl">
                {course.description}
              </p>
              <div className="flex flex-wrap gap-6 text-sm font-medium text-zinc-300">
                <div className="flex items-center"><Clock className="h-5 w-5 mr-2 text-indigo-400" /> 12 Hours of Content</div>
                <div className="flex items-center"><Award className="h-5 w-5 mr-2 text-indigo-400" /> Certificate of Completion</div>
                <div className="flex items-center"><Globe className="h-5 w-5 mr-2 text-indigo-400" /> English</div>
              </div>
            </div>
            
            <div className="hidden lg:block lg:col-span-4">
              <div className="bg-white rounded-3xl p-2 shadow-2xl overflow-hidden">
                <img 
                  src={course.thumbnail} 
                  alt={course.title} 
                  className="w-full h-auto rounded-2xl"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-indigo-600/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="lg:grid lg:grid-cols-12 lg:gap-16">
          {/* Main Content */}
          <div className="lg:col-span-8">
            <section className="mb-16">
              <h2 className="text-2xl font-bold text-zinc-900 mb-8 flex items-center">
                <ShieldCheck className="h-6 w-6 mr-3 text-indigo-600" />
                What you'll learn
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Master the core concepts and advanced techniques",
                  "Build real-world projects for your portfolio",
                  "Understand industry best practices and standards",
                  "Learn from expert instructors with years of experience",
                  "Gain confidence in your professional skills",
                  "Get access to exclusive resources and templates"
                ].map((item, i) => (
                  <div key={i} className="flex items-start space-x-3 p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
                    <CheckCircle className="h-5 w-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span className="text-zinc-700 text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="text-2xl font-bold text-zinc-900 mb-8 flex items-center">
                <BookOpen className="h-6 w-6 mr-3 text-indigo-600" />
                Course Content
              </h2>
              <div className="space-y-4">
                {modules.map((module, i) => (
                  <div key={module.id} className="border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="bg-zinc-50 px-6 py-4 border-b border-zinc-200 flex justify-between items-center">
                      <h3 className="font-bold text-zinc-900">Module {i + 1}: {module.title}</h3>
                      <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{module.lessons.length} Lessons</span>
                    </div>
                    <div className="divide-y divide-zinc-100">
                      {module.lessons.map((lesson: any) => (
                        <div key={lesson.id} className="px-6 py-4 flex items-center justify-between hover:bg-zinc-50 transition-colors">
                          <div className="flex items-center space-x-4">
                            {enrolled || lesson.isFree ? (
                              <PlayCircle className="h-5 w-5 text-indigo-600" />
                            ) : (
                              <Lock className="h-5 w-5 text-zinc-300" />
                            )}
                            <span className={cn("text-sm font-medium", enrolled || lesson.isFree ? "text-zinc-900" : "text-zinc-400")}>
                              {lesson.title}
                            </span>
                          </div>
                          {lesson.isFree && !enrolled && (
                            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest border border-indigo-200 px-2 py-0.5 rounded-full">
                              Preview
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar Action */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-8">
              <div className="bg-white rounded-3xl border border-zinc-200 p-8 shadow-xl shadow-zinc-100">
                <div className="mb-8">
                  <span className="text-4xl font-black text-zinc-900">
                    {course.isFree ? 'FREE' : `$${(course.price / 100).toFixed(2)}`}
                  </span>
                  {!course.isFree && (
                    <p className="text-zinc-400 text-sm mt-2 line-through">$199.99 (75% OFF)</p>
                  )}
                </div>

                {enrolled ? (
                  <Link
                    to={`/courses/${courseId}/lessons/${modules[0]?.lessons[0]?.id}`}
                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center group"
                  >
                    Continue Learning
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                ) : (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center disabled:opacity-70 group active:scale-95"
                  >
                    {enrolling ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      <>
                        {course.isFree ? 'Enroll Now' : 'Buy Now'}
                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                )}

                <div className="mt-8 space-y-4">
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest text-center">This course includes:</p>
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-zinc-600">
                      <PlayCircle className="h-4 w-4 mr-3 text-indigo-600" /> 12 hours on-demand video
                    </div>
                    <div className="flex items-center text-sm text-zinc-600">
                      <ShieldCheck className="h-4 w-4 mr-3 text-indigo-600" /> Full lifetime access
                    </div>
                    <div className="flex items-center text-sm text-zinc-600">
                      <Users className="h-4 w-4 mr-3 text-indigo-600" /> Access on mobile and TV
                    </div>
                    <div className="flex items-center text-sm text-zinc-600">
                      <Award className="h-4 w-4 mr-3 text-indigo-600" /> Certificate of completion
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-50 rounded-3xl p-8 border border-indigo-100">
                <h3 className="font-bold text-indigo-900 mb-4">Training for a team?</h3>
                <p className="text-indigo-700 text-sm mb-6 leading-relaxed">
                  Get your team access to over 25,000 top courses anytime, anywhere.
                </p>
                <button className="w-full bg-white text-indigo-600 py-3 rounded-xl font-bold text-sm border border-indigo-200 hover:bg-indigo-100 transition-all">
                  Lumina for Business
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
