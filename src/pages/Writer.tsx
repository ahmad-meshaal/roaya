import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { novelService, storageService } from '../services/dataService';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileUp, Book, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { extractFirstPageAsImage } from '../lib/pdfUtils';

export default function Writer() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [summary, setSummary] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverBlob, setCoverBlob] = useState<Blob | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
       setError('يرجى اختيار ملف PDF فقط');
       return;
    }

    try {
      setLoading(true);
      setError(null);
      setPdfFile(file);
      
      // Extract first page as cover
      const blob = await extractFirstPageAsImage(file);
      setCoverBlob(blob);
      setCoverPreview(URL.createObjectURL(blob));
    } catch (err) {
      console.error(err);
      setError('فشل استخراج الغلاف من ملف PDF. يرجى التأكد من أن الملف غير محمي.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile || !coverBlob) {
      setError('يرجى رفع ملف الرواية أولاً');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const timestamp = Date.now();
      const userId = user?.uid;
      
      // 1. Upload Cover
      const coverURL = await storageService.uploadFile(`covers/${userId}/${timestamp}.jpg`, coverBlob);
      
      // 2. Upload PDF
      const pdfURL = await storageService.uploadFile(`novels/${userId}/${timestamp}.pdf`, pdfFile);
      
      // 3. Save to Firestore
      const novelId = await novelService.createNovel({
        title,
        summary,
        category,
        coverURL,
        pdfURL,
        status: 'published'
      });

      if (novelId) {
        navigate(`/novel/${novelId}`);
      }
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء الرفع. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="h-screen flex items-center justify-center">يرجى تسجيل الدخول لنشر روايتك</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 md:p-12"
      >
        <div className="text-center mb-12">
           <div className="w-20 h-20 bg-[#FFF5F1] rounded-2xl flex items-center justify-center text-[#FFB08E] mx-auto mb-6 shadow-lg shadow-orange-50">
              <FileUp size={40} />
           </div>
           <h1 className="font-serif text-5xl font-black mb-4">انشر روايتك</h1>
           <p className="text-gray-400">ارفع ملف PDF وسيتم استخراج الغلاف تلقائياً من الصفحة الأولى.</p>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-3" dir="rtl">
            <AlertCircle size={20} />
            <p className="font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8" dir="rtl">
           {/* File Upload Area */}
           <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-4">
                 <div className="aspect-[3/4] bg-[#F8F8F8] border-2 border-dashed border-[#EFEFEF] rounded-2xl flex flex-col items-center justify-center overflow-hidden relative group">
                    {coverPreview ? (
                      <>
                        <img src={coverPreview} className="w-full h-full object-cover" alt="Cover Preview" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                           <button 
                             type="button" 
                             onClick={() => document.getElementById('pdf-upload')?.click()}
                             className="bg-white text-[#1A1A1A] px-4 py-2 rounded-lg font-bold text-sm"
                           >
                             تغيير الملف
                           </button>
                        </div>
                      </>
                    ) : (
                      <div className="text-center p-6">
                        <FileUp size={48} className="text-gray-300 mx-auto mb-4" />
                        <p className="text-sm text-gray-400 font-medium">اسحب ملف PDF أو اضغط هنا لرفعه</p>
                      </div>
                    )}
                    <input 
                      id="pdf-upload"
                      type="file" 
                      accept=".pdf"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                 </div>
              </div>

              <div className="md:col-span-8 space-y-6">
                 <div>
                    <label className="block text-sm font-bold mb-2">عنوان الرواية</label>
                    <input 
                      type="text" 
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="أدخل عنوان الرواية..."
                      className="input-field text-xl font-serif"
                      required
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-bold mb-2">تصنيف الرواية</label>
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="input-field"
                      required
                    >
                      <option value="">اختر تصنيفاً</option>
                      <option value="دراما">دراما</option>
                      <option value="رومانسي">رومانسي</option>
                      <option value="خيال">خيال</option>
                      <option value="رعب">رعب</option>
                      <option value="تاريخي">تاريخي</option>
                      <option value="بوليسي">بوليسي</option>
                    </select>
                 </div>
                 <div>
                    <label className="block text-sm font-bold mb-2">ملخص القصة</label>
                    <textarea 
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="اكتب ملخصاً مشوقاً لجذب القراء..."
                      className="input-field h-32 resize-none"
                      required
                    />
                 </div>
              </div>
           </div>

           <button 
             type="submit" 
             disabled={loading || !pdfFile}
             className="w-full btn-primary h-16 text-xl flex items-center justify-center gap-3 disabled:bg-gray-200"
           >
             {loading ? (
               <>
                 <Loader2 className="animate-spin" />
                 جاري المعالجة والرفع...
               </>
             ) : (
               <>
                 <CheckCircle size={24} />
                 نشر الرواية الآن
               </>
             )}
           </button>
        </form>
      </motion.div>
    </div>
  );
}
