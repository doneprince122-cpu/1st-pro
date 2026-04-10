import { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, getDocs, query, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { 
  Plus, Search, Edit2, Trash2, Eye, 
  MoreVertical, Loader2, BookOpen, CheckCircle, XCircle 
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

export default function AdminCourses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'courses'), orderBy('title'));
      const snapshot = await getDocs(q);
      setCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const toggleStatus = async (course: any) => {
    const newStatus = course.status === 'published' ? 'draft' : 'published';
    try {
      await updateDoc(doc(db, 'courses', course.id), { status: newStatus });
      toast.success(`Course ${newStatus === 'published' ? 'published' : 'moved to draft'}`);
      fetchCourses();
    } catch (error) {
      console.error(error);
      toast.error('Update failed');
    }
  };

  const deleteCourse = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this course? This action is irreversible.')) return;
    try {
      await deleteDoc(doc(db, 'courses', id));
      toast.success('Course deleted');
      fetchCourses();
    } catch (error) {
      console.error(error);
      toast.error('Delete failed');
    }
  };

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-zinc-900 tracking-tight mb-2">Course Management</h1>
          <p className="text-zinc-500 font-medium">Create, edit, and manage your educational content.</p>
        </div>
        <Link 
          to="/admin/courses/new"
          className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center active:scale-95"
        >
          <Plus className="h-5 w-5 mr-2" />
          Create New Course
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-zinc-100">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-zinc-50 border border-zinc-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-50 text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                <th className="px-8 py-4">Course</th>
                <th className="px-8 py-4">Price</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4">Students</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center">
                    <Loader2 className="h-12 w-12 text-indigo-600 animate-spin mx-auto mb-4" />
                    <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">Loading courses...</p>
                  </td>
                </tr>
              ) : filteredCourses.length > 0 ? (
                filteredCourses.map((course) => (
                  <tr key={course.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-4">
                        <img 
                          src={course.thumbnail} 
                          className="h-12 w-20 rounded-xl object-cover border border-zinc-100" 
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="text-sm font-black text-zinc-900 leading-tight mb-1">{course.title}</p>
                          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">ID: {course.id.slice(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-sm font-black text-indigo-600">
                        {course.isFree ? 'FREE' : `$${(course.price / 100).toFixed(2)}`}
                      </p>
                    </td>
                    <td className="px-8 py-6">
                      <button 
                        onClick={() => toggleStatus(course)}
                        className={cn(
                          "flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border transition-all",
                          course.status === 'published' 
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100" 
                            : "bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100"
                        )}
                      >
                        {course.status === 'published' ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        {course.status}
                      </button>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-sm font-bold text-zinc-600">1.2k</p>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Link 
                          to={`/courses/${course.id}`}
                          className="p-2 text-zinc-400 hover:text-indigo-600 transition-colors"
                          title="View Public Page"
                        >
                          <Eye className="h-5 w-5" />
                        </Link>
                        <Link 
                          to={`/admin/courses/${course.id}/edit`}
                          className="p-2 text-zinc-400 hover:text-blue-600 transition-colors"
                          title="Edit Course"
                        >
                          <Edit2 className="h-5 w-5" />
                        </Link>
                        <button 
                          onClick={() => deleteCourse(course.id)}
                          className="p-2 text-zinc-400 hover:text-red-600 transition-colors"
                          title="Delete Course"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center">
                    <div className="bg-zinc-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                      <BookOpen className="h-8 w-8 text-zinc-300" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 mb-2">No courses found</h3>
                    <p className="text-zinc-500">Start by creating your first course.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
