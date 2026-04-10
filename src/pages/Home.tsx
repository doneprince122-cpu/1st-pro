import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, CheckCircle, Star, Users, PlayCircle, ShieldCheck, Sparkles, Globe, Zap, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRef } from 'react';

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 10]);

  const benefits = [
    { icon: <Zap className="h-6 w-6 text-indigo-600" />, title: "Instant Access", description: "Start learning the moment you enroll with lifetime access to all course materials." },
    { icon: <Globe className="h-6 w-6 text-indigo-600" />, title: "Global Network", description: "Connect with students and mentors from over 120 countries worldwide." },
    { icon: <Sparkles className="h-6 w-6 text-indigo-600" />, title: "Premium Content", description: "Curated curriculum designed by industry veterans and academic experts." },
    { icon: <Trophy className="h-6 w-6 text-indigo-600" />, title: "Career Growth", description: "90% of our graduates report a career advancement within 6 months." }
  ];

  return (
    <div ref={containerRef} className="overflow-hidden bg-white perspective-container">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-20 pb-32 lg:pt-32 lg:pb-48 bg-grid">
        {/* Animated Background Elements */}
        <motion.div 
          style={{ y: y1, rotate: rotate }}
          className="absolute top-20 right-[10%] w-64 h-64 bg-indigo-100 rounded-[40px] blur-3xl opacity-30 -z-10"
        />
        <motion.div 
          style={{ y: y2, rotate: -rotate }}
          className="absolute bottom-20 left-[5%] w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-20 -z-10"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50, rotateY: 10 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="lg:col-span-7 preserve-3d"
            >
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-2xl bg-white border border-zinc-200 shadow-sm mb-8 brutal-shadow-hover transition-all cursor-default"
              >
                <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">The Future of Learning</span>
                <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
              </motion.div>
              
              <h1 className="text-6xl lg:text-8xl font-black text-zinc-900 leading-[0.9] mb-8 tracking-tighter text-gradient">
                Elevate Your <br />
                <span className="text-indigo-600">Potential.</span>
              </h1>
              
              <p className="text-xl text-zinc-500 mb-12 leading-relaxed max-w-xl font-medium">
                Lumina is more than a platform. It's a 3D immersive learning experience designed to turn curiosity into mastery.
              </p>
              
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
                <Link 
                  to="/courses" 
                  className="bg-zinc-900 text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-indigo-600 transition-all brutal-shadow hover:brutal-shadow-hover flex items-center justify-center group active:scale-95"
                >
                  Explore Catalog
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  to="/auth?mode=signup" 
                  className="bg-white text-zinc-900 border-2 border-zinc-900 px-10 py-5 rounded-2xl font-black text-lg hover:bg-zinc-50 transition-all flex items-center justify-center active:scale-95"
                >
                  Get Started
                </Link>
              </div>

              <div className="mt-16 flex items-center space-x-8">
                <div className="flex -space-x-4">
                  {[1,2,3,4,5].map(i => (
                    <motion.img 
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + (i * 0.1) }}
                      src={`https://picsum.photos/seed/user${i}/100/100`} 
                      alt="User" 
                      className="h-12 w-12 rounded-2xl border-4 border-white shadow-lg object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ))}
                </div>
                <div className="text-sm font-bold text-zinc-400 uppercase tracking-widest">
                  <span className="text-zinc-900">50k+</span> Active Minds
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, rotateY: -20, rotateX: 10 }}
              animate={{ opacity: 1, scale: 1, rotateY: -10, rotateX: 5 }}
              whileHover={{ rotateY: 0, rotateX: 0, scale: 1.02 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="hidden lg:block lg:col-span-5 relative preserve-3d"
            >
              <div className="relative z-10 rounded-[40px] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] border-[12px] border-white bg-white">
                <img 
                  src="https://picsum.photos/seed/learning-3d/1000/1200" 
                  alt="Learning" 
                  className="w-full h-auto scale-110 hover:scale-100 transition-transform duration-1000"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/40 via-transparent to-transparent"></div>
                
                {/* Floating UI Elements */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute top-10 -left-10 glass-card p-6 rounded-3xl shadow-2xl preserve-3d"
                >
                  <div className="flex items-center space-x-4">
                    <div className="bg-emerald-500 p-2 rounded-xl">
                      <CheckCircle className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-zinc-400 uppercase tracking-widest">Course Progress</p>
                      <p className="text-lg font-black text-zinc-900">84% Complete</p>
                    </div>
                  </div>
                </motion.div>

                <motion.div 
                  animate={{ y: [0, 15, 0] }}
                  transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                  className="absolute bottom-20 -right-10 glass-card p-6 rounded-3xl shadow-2xl preserve-3d"
                >
                  <div className="flex items-center space-x-4">
                    <div className="bg-indigo-600 p-2 rounded-xl">
                      <Trophy className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-zinc-400 uppercase tracking-widest">New Achievement</p>
                      <p className="text-lg font-black text-zinc-900">React Master</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-32 bg-zinc-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-10 invert"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-24">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl lg:text-6xl font-black text-white mb-6 tracking-tighter"
            >
              Engineered for <span className="text-indigo-400">Excellence.</span>
            </motion.h2>
            <p className="text-zinc-400 max-w-2xl mx-auto text-lg font-medium">
              We've rebuilt the learning experience from the ground up to be more engaging, interactive, and effective.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -10, rotateX: 5, rotateY: -5 }}
                className="bg-zinc-800/50 backdrop-blur-lg p-10 rounded-[32px] border border-zinc-700 hover:border-indigo-500/50 transition-all group preserve-3d"
              >
                <div className="bg-indigo-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-indigo-500 transition-colors">
                  <div className="text-indigo-400 group-hover:text-white transition-colors">
                    {benefit.icon}
                  </div>
                </div>
                <h3 className="text-xl font-black text-white mb-4 tracking-tight">{benefit.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed font-medium">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses Preview */}
      <section className="py-32 bg-white perspective-container">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
            <div>
              <h2 className="text-4xl lg:text-6xl font-black text-zinc-900 mb-6 tracking-tighter">Trending <span className="text-indigo-600">Knowledge.</span></h2>
              <p className="text-zinc-500 text-lg font-medium">The most sought-after skills in the industry, right now.</p>
            </div>
            <Link to="/courses" className="bg-zinc-100 text-zinc-900 px-8 py-4 rounded-2xl font-black text-sm flex items-center hover:bg-zinc-200 transition-all active:scale-95">
              View All Courses <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[1, 2, 3].map((i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group card-3d preserve-3d"
              >
                <div className="aspect-[4/3] relative rounded-[32px] overflow-hidden mb-8 shadow-2xl">
                  <img 
                    src={`https://picsum.photos/seed/course-3d-${i}/800/600`} 
                    alt="Course" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="absolute top-6 left-6 glass-card px-4 py-2 rounded-2xl text-xs font-black text-zinc-900 uppercase tracking-widest">
                    {i === 1 ? 'Free' : 'Premium'}
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <div className="flex text-amber-400">
                      {[1,2,3,4,5].map(s => <Star key={s} className="h-4 w-4 fill-current" />)}
                    </div>
                    <span className="text-zinc-400 text-xs font-black uppercase tracking-widest">4.9 Rating</span>
                  </div>
                  
                  <h3 className="text-2xl font-black text-zinc-900 leading-tight group-hover:text-indigo-600 transition-colors">
                    {i === 1 ? 'UI/UX Design Fundamentals' : i === 2 ? 'Full-Stack Web Development' : 'AI & Machine Learning'}
                  </h3>
                  
                  <div className="flex items-center justify-between pt-6 border-t border-zinc-100">
                    <div className="flex items-center space-x-3">
                      <img src={`https://picsum.photos/seed/inst-${i}/100/100`} className="h-10 w-10 rounded-xl object-cover" referrerPolicy="no-referrer" />
                      <span className="text-sm font-black text-zinc-600">Alex Rivera</span>
                    </div>
                    <span className="text-xl font-black text-indigo-600">{i === 1 ? 'FREE' : '$99'}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-indigo-600 relative overflow-hidden perspective-container">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-48 -left-48 w-[600px] h-[600px] border-[40px] border-white/10 rounded-full"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-48 -right-48 w-[800px] h-[800px] border-[60px] border-white/5 rounded-full"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="preserve-3d"
          >
            <h2 className="text-5xl lg:text-8xl font-black text-white mb-8 tracking-tighter leading-none">
              Start Your <br />
              <span className="text-indigo-200">Evolution.</span>
            </h2>
            <p className="text-indigo-100 text-xl mb-16 max-w-2xl mx-auto font-medium">
              Join 50,000+ students already mastering the skills of tomorrow.
            </p>
            <Link 
              to="/auth?mode=signup" 
              className="bg-white text-indigo-600 px-12 py-6 rounded-[32px] font-black text-xl hover:bg-indigo-50 transition-all shadow-[0_20px_50px_rgba(0,0,0,0.2)] active:scale-95 inline-block brutal-shadow-hover"
            >
              Join Lumina Today
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
