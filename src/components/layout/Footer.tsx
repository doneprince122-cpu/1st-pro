import { BookOpen, Github, Twitter, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-zinc-200 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center space-x-2 mb-6">
              <div className="bg-indigo-600 p-1.5 rounded-lg">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-zinc-900">Lumina</span>
            </Link>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Empowering learners worldwide with high-quality, accessible education. Join our community of experts and students today.
            </p>
          </div>
          
          <div>
            <h3 className="text-zinc-900 font-semibold mb-4">Platform</h3>
            <ul className="space-y-2 text-sm text-zinc-600">
              <li><Link to="/courses" className="hover:text-indigo-600 transition-colors">Course Catalog</Link></li>
              <li><Link to="/pricing" className="hover:text-indigo-600 transition-colors">Pricing Plans</Link></li>
              <li><Link to="/blog" className="hover:text-indigo-600 transition-colors">Blog</Link></li>
              <li><Link to="/faq" className="hover:text-indigo-600 transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-zinc-900 font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-zinc-600">
              <li><Link to="/about" className="hover:text-indigo-600 transition-colors">About Us</Link></li>
              <li><Link to="/careers" className="hover:text-indigo-600 transition-colors">Careers</Link></li>
              <li><Link to="/contact" className="hover:text-indigo-600 transition-colors">Contact</Link></li>
              <li><Link to="/privacy" className="hover:text-indigo-600 transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-zinc-900 font-semibold mb-4">Connect</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-zinc-400 hover:text-indigo-600 transition-colors"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="text-zinc-400 hover:text-indigo-600 transition-colors"><Github className="h-5 w-5" /></a>
              <a href="#" className="text-zinc-400 hover:text-indigo-600 transition-colors"><Linkedin className="h-5 w-5" /></a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-zinc-100 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-zinc-400 text-xs mb-4 md:mb-0">
            © {new Date().getFullYear()} Lumina Learning Platform. All rights reserved.
          </p>
          <div className="flex space-x-6 text-xs text-zinc-400">
            <a href="#" className="hover:text-zinc-600">Terms of Service</a>
            <a href="#" className="hover:text-zinc-600">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
