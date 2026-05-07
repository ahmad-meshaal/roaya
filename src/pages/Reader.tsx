import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { novelService } from '../services/dataService';
import { ArrowRight, Download, Maximize2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Reader() {
  const { novelId } = useParams<{ novelId: string }>();
  const [novel, setNovel] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (novelId) {
      novelService.getNovel(novelId).then((n) => {
        setNovel(n);
        setLoading(false);
      });
    }
  }, [novelId]);

  if (loading) return <div className="h-screen flex items-center justify-center">جاري فتح الكتاب...</div>;
  if (!novel || !novel.pdfURL) return <div className="h-screen flex items-center justify-center">الملف غير موجود</div>;

  return (
    <div className="min-h-screen bg-[#F8F8F8] flex flex-col">
      {/* Reader Toolbar */}
      <div className="bg-white border-b border-[#E5E5E5] py-4 px-6 sticky top-16 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between" dir="rtl">
           <div className="flex items-center gap-4">
              <Link to={`/novel/${novelId}`} className="text-gray-500 hover:text-[#1A1A1A] flex items-center gap-2">
                <ArrowRight size={20} />
                <span className="font-bold">العودة للرواية</span>
              </Link>
              <div className="h-6 w-px bg-gray-200" />
              <h1 className="font-serif text-xl font-bold text-[#1A1A1A]">{novel.title}</h1>
           </div>
           
           <div className="flex items-center gap-3">
              <a 
                href={novel.pdfURL} 
                target="_blank" 
                rel="noreferrer"
                className="btn-secondary py-2 px-4 flex items-center gap-2 text-sm"
              >
                <Download size={18} />
                تحميل PDF
              </a>
              <button 
                onClick={() => window.open(novel.pdfURL, '_blank')}
                className="btn-primary py-2 px-4 flex items-center gap-2 text-sm"
              >
                <Maximize2 size={18} />
                ملء الشاشة
              </button>
           </div>
        </div>
      </div>

      {/* PDF Viewer Container */}
      <div className="flex-1 flex flex-col items-center p-4 md:p-8">
         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="w-full max-w-5xl h-[calc(100vh-200px)] bg-white rounded-3xl shadow-xl overflow-hidden border border-[#EFEFEF]"
         >
            <iframe 
              src={`${novel.pdfURL}#toolbar=0`} 
              className="w-full h-full border-none"
              title={novel.title}
            />
         </motion.div>
      </div>

      {/* Bottom Ad/Info space */}
      <div className="bg-white border-t border-[#E5E5E5] py-6 text-center text-gray-400 text-sm">
         قراءة ممتعة مع رواية - {novel.title}
      </div>
    </div>
  );
}
