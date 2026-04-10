import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, getDocs, query, orderBy, updateDoc } from 'firebase/firestore';
import { 
  PlayCircle, CheckCircle, ChevronLeft, ChevronRight, 
  Menu, X, BookOpen, Clock, Loader2, ArrowLeft 
} from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export default function LessonPlayer({ user }: { user: any }) {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [currentLesson, setCurrentLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!courseId || !lessonId) return;
      setLoading(true);
      try {
        const courseDoc = await getDoc(doc(db, 'courses', courseId));
        if (!courseDoc.exists()) {
          toast.error('Course not found');
          navigate('/courses');
          return;
        }
        setCourse({ id: courseDoc.id, ...courseDoc.data() });

        // Check enrollment (security rules will block if not enrolled)
        const enrollmentDoc = await getDoc(doc(db, 'enrollments', `${user.uid}_${courseId}`));
        
        // Fetch modules and lessons
        const modulesSnapshot = await getDocs(query(collection(db, `courses/${courseId}/modules`), orderBy('order')));
        const modulesData = await Promise.all(modulesSnapshot.docs.map(async (mDoc) => {
          const lessonsSnapshot = await getDocs(query(collection(db, `courses/${courseId}/modules/${mDoc.id}/lessons`), orderBy('order')));
          const lessons = lessonsSnapshot.docs.map(lDoc => ({ id: lDoc.id, ...lDoc.data() }));
          
          // Find current lesson
          const foundLesson = lessons.find(l => l.id === lessonId);
          if (foundLesson) setCurrentLesson(foundLesson);
          
          return { id: mDoc.id, ...mDoc.data(), lessons };
        }));
        setModules(modulesData);

        if (!enrollmentDoc.exists() && (!currentLesson || !currentLesson.isFree)) {
          // If not enrolled and lesson is not free, security rules will fail the fetch anyway
          // but we can proactively redirect if we know.
        }

      } catch (error: any) {
        console.error(error);
        toast.error('Access denied or course not found');
        navigate(`/courses/${courseId}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [courseId, lessonId, user, navigate]);

  const handleComplete = async () => {
    if (!courseId || !user) return;
    try {
      // Update progress in enrollment
      const enrollmentRef = doc(db, 'enrollments', `${user.uid}_${courseId}`);
      const enrollmentDoc = await getDoc(enrollmentRef);
      if (enrollmentDoc.exists()) {
        // Simple progress calculation for demo
        const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
        const currentProgress = enrollmentDoc.data().progress || 0;
        const newProgress = Math.min(100, currentProgress + (100 / totalLessons));
        
        await updateDoc(enrollmentRef, {
          progress: Math.round(newProgress),
          status: newProgress >= 100 ? 'completed' : 'active'
        });
        toast.success('Lesson marked as complete!');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to update progress');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-900">
        <Loader2 className="h-12 w-12 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!currentLesson) return null;

  return (
    <div className="flex h-[calc(100vh-64px)] bg-zinc-950 overflow-hidden">
      {/* Main Player Area */}
      <div className="flex-grow flex flex-col overflow-y-auto custom-scrollbar">
        <div className="bg-black aspect-video w-full flex items-center justify-center relative group">
          <iframe
            src={currentLesson.videoUrl.replace('watch?v=', 'embed/')}
            className="w-full h-full"
            allowFullScreen
            title={currentLesson.title}
          />
        </div>
        
        <div className="p-8 lg:p-12 bg-white flex-grow">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <Link to={`/courses/${courseId}`} className="text-indigo-600 font-bold text-sm flex items-center mb-4 hover:underline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Course Overview
                </Link>
                <h1 className="text-3xl font-black text-zinc-900 tracking-tight">{currentLesson.title}</h1>
              </div>
              <button 
                onClick={handleComplete}
                className="flex items-center space-x-2 bg-zinc-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-lg active:scale-95"
              >
                <CheckCircle className="h-5 w-5" />
                <span>Mark as Complete</span>
              </button>
            </div>
            
            <div className="prose prose-zinc max-w-none">
              <p className="text-zinc-600 leading-relaxed text-lg">
                {currentLesson.content || "No additional content for this lesson."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Curriculum */}
      <aside className={cn(
        "bg-white border-l border-zinc-200 flex flex-col transition-all duration-300",
        sidebarOpen ? "w-96" : "w-0 border-none"
      )}>
        <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50">
          <h2 className="font-black text-zinc-900 uppercase tracking-widest text-xs">Course Content</h2>
          <button onClick={() => setSidebarOpen(false)} className="text-zinc-400 hover:text-zinc-900">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="flex-grow overflow-y-auto custom-scrollbar">
          {modules.map((module, i) => (
            <div key={module.id} className="border-b border-zinc-50">
              <div className="px-6 py-4 bg-zinc-50/50">
                <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest">Module {i + 1}: {module.title}</h3>
              </div>
              <div className="divide-y divide-zinc-50">
                {module.lessons.map((lesson: any) => (
                  <Link
                    key={lesson.id}
                    to={`/courses/${courseId}/lessons/${lesson.id}`}
                    className={cn(
                      "flex items-center space-x-4 px-6 py-4 transition-all hover:bg-indigo-50/50",
                      lesson.id === lessonId ? "bg-indigo-50 border-l-4 border-indigo-600" : ""
                    )}
                  >
                    <div className={cn(
                      "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
                      lesson.id === lessonId ? "bg-indigo-600 text-white" : "bg-zinc-100 text-zinc-400"
                    )}>
                      {lesson.id === lessonId ? <PlayCircle className="h-4 w-4" /> : <span className="text-xs font-bold">{lesson.order}</span>}
                    </div>
                    <span className={cn(
                      "text-sm font-bold leading-tight",
                      lesson.id === lessonId ? "text-indigo-600" : "text-zinc-600"
                    )}>
                      {lesson.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Sidebar Toggle (when closed) */}
      {!sidebarOpen && (
        <button 
          onClick={() => setSidebarOpen(true)}
          className="fixed right-4 bottom-4 bg-indigo-600 text-white p-4 rounded-full shadow-2xl z-50 hover:scale-110 transition-transform"
        >
          <Menu className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}
