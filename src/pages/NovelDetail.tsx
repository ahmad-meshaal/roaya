import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { novelService } from '../services/dataService';
import { Book, Play, User as UserIcon, Calendar, Hash, Heart, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NovelDetail() {
  const { id } = useParams<{ id: string }>();
  const [novel, setNovel] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      Promise.all([
        novelService.getNovel(id),
        novelService.getChapters(id)
      ]).then(([n, c]) => {
        setNovel(n);
        setChapters(c || []);
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) return <div className="h-screen flex items-center justify-center">تحميل...</div>;
  if (!novel) return <div className="h-screen flex items-center justify-center">الرواية غير موجودة</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12" dir="rtl">
        {/* Sidebar / Cover */}
        <div className="md:col-span-4">
          <div className="sticky top-24">
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="rounded-3xl overflow-hidden shadow-2xl bg-white aspect-[3/4]"
            >
              <img 
                src={novel.coverURL || `https://picsum.photos/seed/${novel.id}/800/1000`} 
                alt={novel.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </motion.div>
            
            <div className="mt-8 flex gap-4">
              <button className="flex-1 btn-primary flex items-center justify-center gap-2">
                <Heart size={20} />
                أعجبني
              </button>
              <button className="btn-secondary">
                <Share2 size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Info / Chapters */}
        <div className="md:col-span-8">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-2 font-bold text-[#FFB08E] mb-4">
               <span className="px-3 py-1 bg-[#FFB08E]/10 rounded-full text-sm">{novel.category || 'رواية'}</span>
            </div>
            <h1 className="font-serif text-5xl md:text-6xl font-black mb-6 leading-tight">
              {novel.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-6 text-gray-500 mb-8 border-y border-gray-100 py-6">
              <Link to={`/profile/${novel.authorId}`} className="flex items-center gap-2 hover:text-[#1A1A1A]">
                 <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                    <UserIcon size={14} />
                 </div>
                 <span className="font-medium">{novel.authorName}</span>
              </Link>
              <div className="flex items-center gap-2">
                 <Calendar size={18} />
                 <span>تم النشر في {new Date(novel.createdAt?.seconds * 1000).toLocaleDateString('ar-EG')}</span>
              </div>
              <div className="flex items-center gap-2">
                 <Book size={18} />
                 <span>{chapters.length} فصول</span>
              </div>
            </div>

            <div className="prose prose-lg max-w-none text-gray-600 mb-12">
               <p className="leading-relaxed whitespace-pre-wrap">{novel.summary}</p>
            </div>

            <div className="mt-16">
              <Link 
                to={`/read/${novel.id}`}
                className="w-full btn-primary h-16 flex items-center justify-center gap-3 text-xl"
              >
                <Play size={24} fill="currentColor" />
                ابدأ القراءة الآن
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
