import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookText, User, LogOut, PlusCircle, Search } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar() {
  const { user, profile, signIn, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#E5E5E5]">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-[#FFB08E] rounded-xl flex items-center justify-center text-white transition-transform group-hover:rotate-6">
            <BookText size={24} />
          </div>
          <span className="font-serif text-2xl font-bold tracking-tight text-[#2D2D2D]">رواية</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 flex-1 justify-center max-w-lg mx-8" dir="rtl">
          <div className="relative w-full">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
            <input 
              type="text" 
              placeholder="ابحث عن رحلتك القادمة..." 
              className="w-full pr-12 pl-4 py-3 bg-[#F8F8F8] border border-[#EFEFEF] rounded-2xl focus:ring-1 focus:ring-[#FFB08E] focus:bg-white text-sm outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link 
                to="/write" 
                className="flex items-center gap-2 text-[#1A1A1A] hover:opacity-70 transition-opacity"
              >
                <PlusCircle size={24} />
                <span className="hidden sm:inline font-medium">ابدأ الكتابة</span>
              </Link>
              <div className="relative group">
                <button className="flex items-center gap-2">
                  <img 
                    src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                    alt={user.displayName || ''} 
                    className="w-8 h-8 rounded-full border border-gray-200"
                    referrerPolicy="no-referrer"
                  />
                </button>
                <div className="absolute right-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  <div className="bg-white border border-[#E5E5E5] rounded-xl shadow-lg w-48 overflow-hidden">
                    <Link to={`/profile/${user.uid}`} className="flex items-center gap-2 px-4 py-3 hover:bg-gray-50 transition-colors text-right" dir="rtl">
                      <User size={18} />
                      <span>الملف الشخصي</span>
                    </Link>
                    <button 
                      onClick={() => logout()}
                      className="flex items-center gap-2 px-4 py-3 hover:bg-red-50 text-red-500 w-full text-right transition-colors"
                      dir="rtl"
                    >
                      <LogOut size={18} />
                      <span>تسجيل الخروج</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <button 
              onClick={() => signIn()}
              className="btn-primary"
            >
              ابدأ الآن
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
