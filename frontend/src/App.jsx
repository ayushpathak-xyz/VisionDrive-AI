import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import MobileBottomNav from './components/MobileBottomNav';
import Dashboard from './pages/Dashboard';
import Detect from './pages/Detect';
import SignLibrary from './pages/SignLibrary';
import History from './pages/History';
import Analytics from './pages/Analytics';
import { INITIAL_HISTORY } from './data/gtsrbSigns';

const STORAGE_KEY = 'visiondrive_history_v1';

export default function App() {
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_HISTORY;
    } catch {
      return INITIAL_HISTORY;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const handleNewDetection = (entry) => {
    setHistory((prev) => [entry, ...prev].slice(0, 30));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#F8FAFC] text-[#111827] flex flex-col">
        <Navbar />

        <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          <Routes>
            <Route path="/" element={<Dashboard onNewDetection={handleNewDetection} />} />
            <Route path="/detect" element={<Detect onNewDetection={handleNewDetection} />} />
            <Route path="/library" element={<SignLibrary />} />
            <Route
              path="/history"
              element={<History history={history} onClearHistory={handleClearHistory} />}
            />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </main>

        <MobileBottomNav />
      </div>
    </BrowserRouter>
  );
}
