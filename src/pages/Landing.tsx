import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { novelService } from '../services/dataService';
import { Book, Heart, Eye, ArrowRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Landing() {
  const [novels, setNovels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    novelService.getPublishedNovels(9).then(res => {
      setNovels(res || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="pb-20">
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden bg-white">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-30 pointer-events-none">
           <div className="absolute top-[-10%] left-[20%] w-[400px] h-[400px] bg-[#FFB08E] blur-[150px] rounded-full" />
           <div className="absolute bottom-[-10%] right-[10%] w-[300px] h-[300px] bg-[#FFDECF] blur-[120px] rounded-full" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center text-center"
          >
            <div className="w-20 h-20 bg-[#FFF5F1] border border-[#FFB08E]/20 rounded-full flex items-center justify-center text-[#FFB08E] mb-10 shadow-lg shadow-orange-50">
               <Plus size={40} strokeWidth={2.5} />
            </div>

            <h1 className="font-serif text-6xl md:text-7xl font-bold mb-6 tracking-tight text-[#2D2D2D]">
               ابدأ <span className="text-[#FFB08E]">تحفتك الأدبية</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-xl mx-auto mb-12 leading-relaxed" dir="rtl">
              اكتشف عالم الرواية، شارك خيالك، وابنِ جمهورك في أكبر منصة عربية للمبدعين.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6">
              <Link to="/write" className="btn-primary flex items-center gap-2 group">
                ابدأ رحلة الكتابة
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="btn-secondary">تصفح الروايات</button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Novels Grid */}
      <section className="max-w-7xl mx-auto px-4 mt-20">
        <div className="flex items-center justify-between mb-16 border-b border-[#F0F0F0] pb-6" dir="rtl">
          <h2 className="font-serif text-4xl font-black">أحدث النبضات</h2>
          <Link to="/" className="text-[#FFB08E] font-bold flex items-center gap-2 hover:opacity-70 transition-opacity">
            عرض كل الأعمال
            <ArrowRight size={18} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="h-[400px] bg-gray-100 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {novels.map((novel, idx) => (
              <motion.div
                key={novel.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="group cursor-pointer"
              >
                <Link to={`/novel/${novel.id}`}>
                  <div className="aspect-[3/4] rounded-3xl overflow-hidden mb-4 relative shadow-xl transform transition-transform group-hover:-translate-y-2">
                    <img 
                      src={novel.coverURL || `https://picsum.photos/seed/${novel.id}/600/800`} 
                      alt={novel.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                       <span className="text-white font-medium mb-1">{novel.authorName}</span>
                       <span className="text-white/70 text-sm">تم النشر في {new Date(novel.createdAt?.seconds * 1000).toLocaleDateString('ar-EG')}</span>
                    </div>
                  </div>
                  <div className="text-right" dir="rtl">
                    <div className="flex items-center gap-2 text-xs text-[#FFB08E] font-bold uppercase tracking-wider mb-2">
                       <span className="px-2 py-1 bg-[#FFB08E]/10 rounded-lg">{novel.category || 'رواية'}</span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold mb-2 group-hover:text-[#FFB08E] transition-colors">{novel.title}</h3>
                    <div className="flex items-center gap-4 text-gray-400 text-sm">
                       <div className="flex items-center gap-1">
                          <Eye size={16} />
                          <span>{novel.views || 0}</span>
                       </div>
                       <div className="flex items-center gap-1">
                          <Heart size={16} />
                          <span>{novel.likes || 0}</span>
                       </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
