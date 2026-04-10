import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, getDocs, query, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { Star, Filter, Search, BookOpen, Clock, Users, Loader2, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export default function Catalog() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'courses'), where('status', '==', 'published'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCourses(data);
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

  const seedData = async () => {
    try {
      const sampleCourses = [
        {
          title: "Complete Web Development Bootcamp",
          description: "Learn HTML, CSS, JS, React, and Node.js from scratch. Build real-world projects and start your career.",
          price: 9900,
          isFree: false,
          status: "published",
          thumbnail: "https://picsum.photos/seed/webdev/800/450",
          instructorId: "admin"
        },
        {
          title: "Mastering UI/UX Design",
          description: "A comprehensive guide to modern design principles, Figma, and user experience research.",
          price: 0,
          isFree: true,
          status: "published",
          thumbnail: "https://picsum.photos/seed/design/800/450",
          instructorId: "admin"
        },
        {
          title: "Data Science with Python",
          description: "Analyze data, build machine learning models, and visualize insights using Python and its libraries.",
          price: 7900,
          isFree: false,
          status: "published",
          thumbnail: "https://picsum.photos/seed/datascience/800/450",
          instructorId: "admin"
        }
      ];

      for (const course of sampleCourses) {
        const courseRef = await addDoc(collection(db, 'courses'), course);
        
        // Add sample modules and lessons
        const moduleRef = await addDoc(collection(db, `courses/${courseRef.id}/modules`), {
          courseId: courseRef.id,
          title: "Introduction",
          order: 1
        });

        await addDoc(collection(db, `courses/${courseRef.id}/modules/${moduleRef.id}/lessons`), {
          moduleId: moduleRef.id,
          courseId: courseRef.id,
          title: "Welcome to the Course",
          videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          content: "This is the first lesson of the course. Welcome!",
          order: 1,
          isFree: true
        });
      }

      toast.success('Sample data seeded successfully!');
      fetchCourses();
    } catch (error) {
      console.error(error);
      toast.error('Failed to seed data');
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'free' ? course.isFree : !course.isFree);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 perspective-container">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between mb-16 space-y-6 md:space-y-0"
      >
        <div>
          <h1 className="text-5xl font-black text-zinc-900 mb-3 tracking-tighter">Course <span className="text-indigo-600">Catalog.</span></h1>
          <p className="text-zinc-500 font-medium">Master the skills of tomorrow with our curated curriculum.</p>
        </div>
        
        {courses.length === 0 && !loading && (
          <button 
            onClick={seedData}
            className="flex items-center space-x-2 bg-zinc-900 text-white px-8 py-4 rounded-2xl font-black hover:bg-indigo-600 transition-all shadow-xl active:scale-95 brutal-shadow-hover"
          >
            <Plus className="h-5 w-5" />
            <span>Seed Sample Data</span>
          </button>
        )}
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-72 space-y-10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative group"
          >
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 group-focus-within:text-indigo-600 transition-colors" />
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-14 pr-6 py-5 bg-white border-2 border-zinc-100 rounded-[24px] focus:outline-none focus:border-indigo-600 transition-all shadow-sm focus:shadow-xl focus:shadow-indigo-500/10"
            />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-8 rounded-[32px] border border-zinc-100 shadow-sm"
          >
            <h3 className="text-xs font-black text-zinc-400 uppercase tracking-[0.2em] mb-6 flex items-center">
              <Filter className="h-4 w-4 mr-2 text-indigo-600" />
              Filter By
            </h3>
            <div className="space-y-3">
              {['all', 'free', 'paid'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`w-full text-left px-6 py-4 rounded-2xl text-sm font-black transition-all active:scale-95 ${
                    filter === f 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                      : 'text-zinc-600 hover:bg-zinc-50 border border-transparent hover:border-zinc-100'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)} Courses
                </button>
              ))}
            </div>
          </motion.div>
        </aside>

        {/* Course Grid */}
        <div className="flex-grow preserve-3d">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-6">
              <div className="relative">
                <Loader2 className="h-16 w-16 text-indigo-600 animate-spin" />
                <div className="absolute inset-0 blur-xl bg-indigo-500/20 animate-pulse"></div>
              </div>
              <p className="text-zinc-400 font-black uppercase tracking-widest text-xs">Synchronizing Knowledge...</p>
            </div>
          ) : filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
              {filteredCourses.map((course, i) => (
                <motion.div
                  key={course.id}
                  layout
                  initial={{ opacity: 0, y: 20, rotateX: 10 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group card-3d preserve-3d flex flex-col"
                >
                  <Link to={`/courses/${course.id}`} className="aspect-[4/3] relative rounded-[32px] overflow-hidden mb-6 shadow-xl block group-hover:shadow-2xl transition-all duration-500">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="absolute top-6 left-6 glass-card px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest text-zinc-900">
                      {course.isFree ? 'Free' : 'Premium'}
                    </div>
                  </Link>
                  <div className="space-y-4 flex flex-col flex-grow">
                    <div className="flex items-center space-x-2">
                      <div className="flex text-amber-400">
                        {[1, 2, 3, 4, 5].map(s => <Star key={s} className="h-3.5 w-3.5 fill-current" />)}
                      </div>
                      <span className="text-zinc-400 text-[10px] font-black uppercase tracking-widest">4.9 Rating</span>
                    </div>
                    <Link to={`/courses/${course.id}`}>
                      <h3 className="text-xl font-black text-zinc-900 leading-tight group-hover:text-indigo-600 transition-colors line-clamp-2">
                        {course.title}
                      </h3>
                    </Link>
                    <p className="text-zinc-500 text-sm font-medium line-clamp-2 flex-grow">
                      {course.description}
                    </p>
                    <div className="flex items-center justify-between pt-6 border-t border-zinc-100 mt-auto">
                      <div className="flex items-center space-x-4 text-zinc-400 text-[10px] font-black uppercase tracking-widest">
                        <span className="flex items-center"><Clock className="h-4 w-4 mr-1.5 text-indigo-500" /> 12h</span>
                        <span className="flex items-center"><Users className="h-4 w-4 mr-1.5 text-indigo-500" /> 1.2k</span>
                      </div>
                      <span className="text-xl font-black text-indigo-600">
                        {course.isFree ? 'FREE' : `$${(course.price / 100).toFixed(2)}`}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-[40px] border-2 border-dashed border-zinc-200 p-20 text-center"
            >
              <div className="bg-zinc-50 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-8">
                <BookOpen className="h-10 w-10 text-zinc-300" />
              </div>
              <h3 className="text-2xl font-black text-zinc-900 mb-4 tracking-tight">No courses found</h3>
              <p className="text-zinc-500 mb-10 font-medium">Try adjusting your search or filters to find what you're looking for.</p>
              <button 
                onClick={() => { setSearch(''); setFilter('all'); }}
                className="bg-zinc-900 text-white px-10 py-4 rounded-2xl font-black text-sm hover:bg-indigo-600 transition-all active:scale-95"
              >
                Clear all filters
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
