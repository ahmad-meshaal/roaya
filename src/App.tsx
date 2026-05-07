/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import NovelDetail from './pages/NovelDetail';
import Reader from './pages/Reader';
import Writer from './pages/Writer';
import Profile from './pages/Profile';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/novel/:id" element={<NovelDetail />} />
              <Route path="/read/:novelId" element={<Reader />} />
              <Route path="/write" element={<Writer />} />
              <Route path="/profile/:id" element={<Profile />} />
            </Routes>
          </main>
          <footer className="py-12 border-t border-[#E5E5E5] bg-white mt-20">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <h2 className="font-serif text-3xl font-bold mb-4">رواية</h2>
              <p className="text-gray-500 max-w-sm mx-auto mb-8">
                منصة تجمع الكُتاب والقراء في مساحة واحدة للإبداع والجمال الأدبي.
              </p>
              <div className="text-sm text-gray-400">
                &copy; 2026 رواية. جميع الحقوق محفوظة.
              </div>
            </div>
          </footer>
        </div>
      </AuthProvider>
    </Router>
  );
}
