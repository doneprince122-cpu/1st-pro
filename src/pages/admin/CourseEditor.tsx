import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { 
  doc, getDoc, setDoc, updateDoc, collection, 
  getDocs, query, orderBy, addDoc, deleteDoc, serverTimestamp 
} from 'firebase/firestore';
import { 
  ArrowLeft, Save, Plus, Trash2, GripVertical, 
  Video, FileText, Image as ImageIcon, Loader2, CheckCircle, BookOpen 
} from 'lucide-react';
import { motion, Reorder } from 'motion/react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';

export default function CourseEditor() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const isNew = !courseId || courseId === 'new';
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    price: 0,
    isFree: false,
    status: 'draft',
    thumbnail: 'https://picsum.photos/seed/newcourse/800/450'
  });

  const [modules, setModules] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (isNew) {
        setLoading(false);
        return;
      }

      try {
        const courseDoc = await getDoc(doc(db, 'courses', courseId!));
        if (courseDoc.exists()) {
          setCourseData(courseDoc.data() as any);
          
          // Fetch modules and lessons
          const modulesSnap = await getDocs(query(collection(db, `courses/${courseId}/modules`), orderBy('order')));
          const modulesData = await Promise.all(modulesSnap.docs.map(async (mDoc) => {
            const lessonsSnap = await getDocs(query(collection(db, `courses/${courseId}/modules/${mDoc.id}/lessons`), orderBy('order')));
            return {
              id: mDoc.id,
              ...mDoc.data(),
              lessons: lessonsSnap.docs.map(lDoc => ({ id: lDoc.id, ...lDoc.data() }))
            };
          }));
          setModules(modulesData);
        }
      } catch (error) {
        console.error(error);
        toast.error('Failed to load course');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [courseId, isNew]);

  const handleSaveCourse = async () => {
    setSaving(true);
    try {
      if (isNew) {
        const newCourseRef = await addDoc(collection(db, 'courses'), {
          ...courseData,
          createdAt: serverTimestamp()
        });
        toast.success('Course created!');
        navigate(`/admin/courses/${newCourseRef.id}/edit`);
      } else {
        await updateDoc(doc(db, 'courses', courseId!), courseData);
        toast.success('Course updated!');
      }
    } catch (error) {
      console.error(error);
      toast.error('Save failed');
    } finally {
      setSaving(false);
    }
  };

  const addModule = async () => {
    if (isNew) {
      toast.error('Please save the course first');
      return;
    }
    try {
      const newModule = {
        courseId,
        title: 'New Module',
        order: modules.length + 1
      };
      const mRef = await addDoc(collection(db, `courses/${courseId}/modules`), newModule);
      setModules([...modules, { ...newModule, id: mRef.id, lessons: [] }]);
      toast.success('Module added');
    } catch (error) {
      console.error(error);
    }
  };

  const addLesson = async (moduleId: string) => {
    try {
      const moduleIndex = modules.findIndex(m => m.id === moduleId);
      const newLesson = {
        moduleId,
        courseId,
        title: 'New Lesson',
        content: '',
        videoUrl: '',
        order: modules[moduleIndex].lessons.length + 1,
        isFree: false
      };
      const lRef = await addDoc(collection(db, `courses/${courseId}/modules/${moduleId}/lessons`), newLesson);
      
      const updatedModules = [...modules];
      updatedModules[moduleIndex].lessons.push({ ...newLesson, id: lRef.id });
      setModules(updatedModules);
      toast.success('Lesson added');
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/admin/courses" className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
            <ArrowLeft className="h-6 w-6 text-zinc-600" />
          </Link>
          <div>
            <h1 className="text-3xl font-black text-zinc-900 tracking-tight">
              {isNew ? 'Create New Course' : 'Edit Course'}
            </h1>
            <p className="text-zinc-500 font-medium">Build your curriculum and manage course settings.</p>
          </div>
        </div>
        <button
          onClick={handleSaveCourse}
          disabled={saving}
          className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center disabled:opacity-70 active:scale-95"
        >
          {saving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Save className="h-5 w-5 mr-2" />}
          {isNew ? 'Create Course' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Course Settings */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <h2 className="text-sm font-black text-zinc-400 uppercase tracking-widest">Course Settings</h2>
            
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-700 ml-1">Course Title</label>
              <input
                type="text"
                value={courseData.title}
                onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                placeholder="e.g. Advanced React Patterns"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-700 ml-1">Description</label>
              <textarea
                value={courseData.description}
                onChange={(e) => setCourseData({ ...courseData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                placeholder="Describe what students will learn..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-700 ml-1">Price (Cents)</label>
                <input
                  type="number"
                  value={courseData.price}
                  onChange={(e) => setCourseData({ ...courseData, price: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-700 ml-1">Free Course?</label>
                <select
                  value={courseData.isFree ? 'true' : 'false'}
                  onChange={(e) => setCourseData({ ...courseData, isFree: e.target.value === 'true' })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                >
                  <option value="false">Paid</option>
                  <option value="true">Free</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-700 ml-1">Status</label>
              <select
                value={courseData.status}
                onChange={(e) => setCourseData({ ...courseData, status: e.target.value })}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <h2 className="text-sm font-black text-zinc-400 uppercase tracking-widest">Thumbnail</h2>
            <div className="aspect-video rounded-2xl overflow-hidden border border-zinc-100 mb-4">
              <img src={courseData.thumbnail} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <input
              type="text"
              value={courseData.thumbnail}
              onChange={(e) => setCourseData({ ...courseData, thumbnail: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-xs"
              placeholder="Thumbnail URL"
            />
          </div>
        </div>

        {/* Curriculum Builder */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-zinc-900 tracking-tight">Curriculum</h2>
            <button
              onClick={addModule}
              className="text-indigo-600 font-bold text-sm flex items-center hover:underline"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Module
            </button>
          </div>

          {modules.length === 0 ? (
            <div className="bg-zinc-50 rounded-3xl border-2 border-dashed border-zinc-200 p-12 text-center">
              <BookOpen className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
              <p className="text-zinc-500 font-medium">No modules yet. Start building your curriculum.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {modules.map((module, mIndex) => (
                <div key={module.id} className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
                  <div className="px-8 py-4 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <GripVertical className="h-5 w-5 text-zinc-300 cursor-grab" />
                      <input
                        type="text"
                        value={module.title}
                        onChange={(e) => {
                          const updated = [...modules];
                          updated[mIndex].title = e.target.value;
                          setModules(updated);
                        }}
                        className="bg-transparent font-bold text-zinc-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded px-2"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => addLesson(module.id)}
                        className="p-2 text-zinc-400 hover:text-indigo-600 transition-colors"
                        title="Add Lesson"
                      >
                        <Plus className="h-5 w-5" />
                      </button>
                      <button className="p-2 text-zinc-400 hover:text-red-600 transition-colors">
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="divide-y divide-zinc-100">
                    {module.lessons.map((lesson: any, lIndex: number) => (
                      <div key={lesson.id} className="px-8 py-6 hover:bg-zinc-50/50 transition-colors">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-4 flex-grow">
                            <Video className="h-4 w-4 text-zinc-400" />
                            <input
                              type="text"
                              value={lesson.title}
                              onChange={(e) => {
                                const updated = [...modules];
                                updated[mIndex].lessons[lIndex].title = e.target.value;
                                setModules(updated);
                              }}
                              className="bg-transparent text-sm font-bold text-zinc-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded px-2 flex-grow"
                            />
                          </div>
                          <div className="flex items-center space-x-2">
                            <label className="flex items-center text-[10px] font-black uppercase tracking-widest text-zinc-400 cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={lesson.isFree} 
                                onChange={(e) => {
                                  const updated = [...modules];
                                  updated[mIndex].lessons[lIndex].isFree = e.target.checked;
                                  setModules(updated);
                                }}
                                className="mr-2" 
                              />
                              Free Preview
                            </label>
                            <button className="p-1.5 text-zinc-300 hover:text-red-600 transition-colors">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input
                            type="text"
                            placeholder="Video URL (YouTube/Vimeo)"
                            value={lesson.videoUrl}
                            onChange={(e) => {
                              const updated = [...modules];
                              updated[mIndex].lessons[lIndex].videoUrl = e.target.value;
                              setModules(updated);
                            }}
                            className="text-xs px-3 py-2 bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                          <input
                            type="text"
                            placeholder="Lesson Content/Description"
                            value={lesson.content}
                            onChange={(e) => {
                              const updated = [...modules];
                              updated[mIndex].lessons[lIndex].content = e.target.value;
                              setModules(updated);
                            }}
                            className="text-xs px-3 py-2 bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
