import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userService, novelService, storageService } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Users, Book, Settings, UserPlus, Edit3, X, Save } from 'lucide-react';

export default function Profile() {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [novels, setNovels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [totalViews, setTotalViews] = useState(0);
  const [totalLikes, setTotalLikes] = useState(0);
  
  // Edit State
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editPhoto, setEditPhoto] = useState('');
  const [saving, setSaving] = useState(false);

  const isOwner = currentUser?.uid === id;

  useEffect(() => {
    if (id) {
       fetchProfile();
    }
  }, [id]);

  const fetchProfile = async () => {
    const p = await userService.getProfile(id!);
    if (p) {
      setProfile(p);
      setEditName(p.displayName || '');
      setEditBio(p.bio || '');
      setEditPhoto(p.photoURL || '');
      
      const all = await novelService.getPublishedNovels(100);
      const authorNovels = all?.filter((n: any) => n.authorId === id) || [];
      setNovels(authorNovels);
      
      const views = authorNovels.reduce((acc, n) => acc + (n.views || 0), 0);
      const likes = authorNovels.reduce((acc, n) => acc + (n.likes || 0), 0);
      setTotalViews(views);
      setTotalLikes(likes);
    }
    setLoading(false);
  };

  const handleUpdate = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await userService.updateProfile(id, {
        displayName: editName,
        bio: editBio,
        photoURL: editPhoto
      });
      setProfile({ ...profile, displayName: editName, bio: editBio, photoURL: editPhoto });
      setIsEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center">تحميل الملف الشخصي...</div>;
  if (!profile) return <div className="h-screen flex items-center justify-center">المستخدم غير موجود</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-20 pb-32">
       <div className="text-center mb-20 relative">
          {isOwner && (
            <button 
              onClick={() => setIsEditing(true)}
              className="absolute top-0 right-0 p-3 bg-white border border-[#F0F0F0] rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
              title="تعديل الملف الشخصي"
            >
              <Edit3 size={20} className="text-gray-500" />
            </button>
          )}

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-8 relative inline-block"
          >
             <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-white shadow-2xl mx-auto">
                <img 
                  src={profile.photoURL || `https://ui-avatars.com/api/?name=${profile.displayName}&size=200`} 
                  alt={profile.displayName} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
             </div>
             <div className="absolute -bottom-2 -right-2 bg-white px-4 py-1 rounded-full shadow-md border border-gray-100 flex items-center gap-2">
                <span className="text-xs font-bold text-[#FFB08E]">كاتب مُبدع</span>
             </div>
          </motion.div>

          <h1 className="font-serif text-5xl font-black mb-4">{profile.displayName}</h1>
          <p className="text-gray-500 max-w-lg mx-auto mb-8 whitespace-pre-wrap">{profile.bio || 'لا يوجد وصف للملف الشخصي بعد.'}</p>
          
          <div className="flex items-center justify-center gap-12 border-y border-gray-100 py-8 max-w-2xl mx-auto">
             <div className="text-center">
                <div className="text-3xl font-black mb-1">{totalViews}</div>
                <div className="text-gray-400 text-sm font-bold uppercase tracking-wider">مشاهدات</div>
             </div>
             <div className="text-center">
                <div className="text-3xl font-black mb-1">{totalLikes}</div>
                <div className="text-gray-400 text-sm font-bold uppercase tracking-wider">إعجابات</div>
             </div>
             <div className="text-center">
                <div className="text-3xl font-black mb-1">{novels.length}</div>
                <div className="text-gray-400 text-sm font-bold uppercase tracking-wider">روايات</div>
             </div>
             <div className="text-center border-x border-gray-100 px-12">
                <div className="text-3xl font-black mb-1">{profile.followersCount || 0}</div>
                <div className="text-gray-400 text-sm font-bold uppercase tracking-wider">متابعين</div>
             </div>
             <div className="text-center">
                <div className="text-3xl font-black mb-1">{profile.followingCount || 0}</div>
                <div className="text-gray-400 text-sm font-bold uppercase tracking-wider">متابعهم</div>
             </div>
          </div>

          {!isOwner && (
            <div className="mt-10 flex items-center justify-center gap-4">
               <button className="btn-primary flex items-center gap-2 pr-8 pl-8">
                  <UserPlus size={20} />
                  متابعة
               </button>
               <button className="btn-secondary px-8">مراسلة</button>
            </div>
          )}
       </div>

       {/* Edit Modal */}
       <AnimatePresence>
         {isEditing && (
           <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="absolute inset-0 bg-black/40 backdrop-blur-sm"
               onClick={() => setIsEditing(false)}
             />
             <motion.div 
               initial={{ scale: 0.9, opacity: 0, y: 20 }}
               animate={{ scale: 1, opacity: 1, y: 0 }}
               exit={{ scale: 0.9, opacity: 0, y: 20 }}
               className="bg-white rounded-3xl p-8 max-w-lg w-full relative shadow-2xl overflow-y-auto max-h-[90vh]"
               dir="rtl"
             >
               <div className="flex items-center justify-between mb-8">
                 <h3 className="font-serif text-3xl font-bold">تعديل الملف الشخصي</h3>
                 <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                   <X size={24} />
                 </button>
               </div>

               <div className="space-y-6">
                 <div>
                   <label className="block text-sm font-bold mb-2">اسم العرض</label>
                   <input 
                     type="text" 
                     value={editName}
                     onChange={(e) => setEditName(e.target.value)}
                     className="input-field"
                     placeholder="اسمك ككاتب..."
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-bold mb-2">الصورة الشخصية</label>
                   <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 border">
                         <img src={editPhoto || `https://ui-avatars.com/api/?name=${editName}`} className="w-full h-full object-cover" alt="Preview" />
                      </div>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                             setSaving(true);
                             try {
                               const url = await storageService.uploadFile(`profiles/${id}/${Date.now()}.jpg`, file);
                               setEditPhoto(url);
                             } catch (err) {
                               console.error(err);
                             } finally {
                               setSaving(false);
                             }
                          }
                        }}
                        className="text-xs text-gray-500"
                      />
                   </div>
                 </div>
                 <div>
                   <label className="block text-sm font-bold mb-2">السيرة الذاتية (Bio)</label>
                   <textarea 
                     value={editBio}
                     onChange={(e) => setEditBio(e.target.value)}
                     className="input-field h-32 resize-none"
                     placeholder="تحدث عن نفسك وعن كتاباتك..."
                   />
                 </div>
                 <button 
                   onClick={handleUpdate}
                   disabled={saving}
                   className="w-full btn-primary h-14 flex items-center justify-center gap-2"
                 >
                   {saving ? 'جاري الحفظ...' : (
                     <>
                        <Save size={20} />
                        حفظ التغييرات
                     </>
                   )}
                 </button>
               </div>
             </motion.div>
           </div>
         )}
       </AnimatePresence>

        <div className="mt-24">
          <div className="flex items-center justify-between mb-12" dir="rtl">
             <h2 className="font-serif text-3xl font-bold flex items-center gap-3">
                <Book className="text-[#FFB08E]" />
                روايات منشورة
             </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {novels.map((novel) => (
               <Link key={novel.id} to={`/novel/${novel.id}`} className="group">
                  <div className="aspect-[3/4] rounded-2xl overflow-hidden mb-4 shadow-lg group-hover:-translate-y-2 transition-transform">
                     <img 
                       src={novel.coverURL || `https://picsum.photos/seed/${novel.id}/600/800`} 
                       alt={novel.title} 
                       className="w-full h-full object-cover"
                       referrerPolicy="no-referrer"
                     />
                  </div>
                  <h3 className="text-right font-serif text-xl font-bold group-hover:text-[#FFB08E] transition-colors">{novel.title}</h3>
               </Link>
             ))}
             {novels.length === 0 && (
               <div className="col-span-full py-20 text-center bg-gray-50 rounded-3xl text-gray-400">
                  لم يتم نشر أي روايات بعد.
               </div>
             )}
          </div>
       </div>
    </div>
  );
}
