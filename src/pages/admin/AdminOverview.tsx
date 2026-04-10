import { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, getDocs, query, limit, orderBy } from 'firebase/firestore';
import { 
  Users, BookOpen, CreditCard, TrendingUp, 
  ArrowUpRight, ArrowDownRight, Loader2, FileText 
} from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminOverview() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    totalRevenue: 0,
    recentOrders: [] as any[]
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersSnap, coursesSnap, paymentsSnap] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(collection(db, 'courses')),
          getDocs(query(collection(db, 'payments'), orderBy('createdAt', 'desc'), limit(5)))
        ]);

        const allPayments = await getDocs(collection(db, 'payments'));
        const revenue = allPayments.docs.reduce((acc, doc) => acc + (doc.data().amount || 0), 0);

        setStats({
          totalStudents: usersSnap.size,
          totalCourses: coursesSnap.size,
          totalRevenue: revenue,
          recentOrders: paymentsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
      </div>
    );
  }

  const cards = [
    { label: 'Total Students', value: stats.totalStudents, icon: <Users className="h-6 w-6 text-blue-600" />, trend: '+12%', up: true },
    { label: 'Active Courses', value: stats.totalCourses, icon: <BookOpen className="h-6 w-6 text-indigo-600" />, trend: '+2', up: true },
    { label: 'Total Revenue', value: `$${(stats.totalRevenue / 100).toLocaleString()}`, icon: <CreditCard className="h-6 w-6 text-emerald-600" />, trend: '+18%', up: true },
    { label: 'Conversion Rate', value: '3.2%', icon: <TrendingUp className="h-6 w-6 text-amber-600" />, trend: '-0.5%', up: false },
  ];

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-4xl font-black text-zinc-900 tracking-tight mb-2">Admin Dashboard</h1>
        <p className="text-zinc-500 font-medium">Real-time overview of your platform's performance.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {cards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="bg-zinc-50 p-3 rounded-2xl">{card.icon}</div>
              <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-full ${
                card.up ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
              }`}>
                {card.up ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                {card.trend}
              </div>
            </div>
            <p className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-1">{card.label}</p>
            <p className="text-3xl font-black text-zinc-900">{card.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-zinc-100 flex justify-between items-center">
            <h2 className="text-xl font-black text-zinc-900 tracking-tight">Recent Orders</h2>
            <button className="text-indigo-600 font-bold text-sm hover:underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-zinc-50 text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                  <th className="px-8 py-4">Order ID</th>
                  <th className="px-8 py-4">Student</th>
                  <th className="px-8 py-4">Amount</th>
                  <th className="px-8 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-8 py-4 text-xs font-mono text-zinc-500">{order.id.slice(0, 8)}...</td>
                    <td className="px-8 py-4 text-sm font-bold text-zinc-900">User {order.userId.slice(0, 4)}</td>
                    <td className="px-8 py-4 text-sm font-black text-indigo-600">${(order.amount / 100).toFixed(2)}</td>
                    <td className="px-8 py-4">
                      <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full border border-emerald-100">
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-8">
          <div className="bg-zinc-900 rounded-3xl p-8 text-white">
            <h3 className="text-xl font-black mb-6">Quick Actions</h3>
            <div className="space-y-4">
              <button className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-sm hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center">
                <BookOpen className="h-4 w-4 mr-2" />
                Create New Course
              </button>
              <button className="w-full bg-zinc-800 text-white py-4 rounded-2xl font-black text-sm hover:bg-zinc-700 transition-all active:scale-95 flex items-center justify-center">
                <FileText className="h-4 w-4 mr-2" />
                Write Blog Post
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-zinc-200 p-8">
            <h3 className="text-sm font-black text-zinc-400 uppercase tracking-widest mb-6">Platform Health</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-zinc-600">Server Status</span>
                <span className="flex items-center text-emerald-600 text-xs font-bold">
                  <div className="w-2 h-2 bg-emerald-600 rounded-full mr-2 animate-pulse"></div>
                  Operational
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-zinc-600">Database Latency</span>
                <span className="text-zinc-900 text-xs font-bold">42ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
