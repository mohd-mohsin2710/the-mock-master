"use client";
import { useState, useEffect } from "react";
import Logo from "../components/Logo";

export default function LandingListingPage() {
  const [testSeries, setTestSeries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAvailableTests() {
      try {
        const res = await fetch("/api/admin/get-all-tests");
        const data = await res.json();
        if (data.success) {
          setTestSeries(data.tests);
        }
      } catch (err) {
        console.error("Listing load crash:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAvailableTests();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans">
      <header className="bg-[#1e293b] text-white h-14 px-6 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-3">
          <Logo className="w-10 h-10" />
          <h1 className="font-bold text-sm md:text-base text-slate-200">TheMockMaster Portal</h1>
        </div>
        <a href="/admin/upload" className="text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all">
          + Admin Panel
        </a>
      </header>

      <main className="max-w-4xl w-full mx-auto p-6 flex-1 my-6">
        <div className="mb-8">
          <h2 className="text-2xl font-black text-slate-800">Available Practice Tests</h2>
          <p className="text-sm text-slate-400 font-medium">Select a mock test below to initialize real-time exam dashboard stimulation.</p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-500 font-bold">Syncing Test Inventories... ⏳</div>
        ) : testSeries.length === 0 ? (
          <div className="bg-white border rounded-2xl p-12 text-center text-slate-400 font-medium shadow-sm">
            No mock test frameworks uploaded yet. Go to Admin Panel to upload your first Excel sheet!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testSeries.map((test) => (
              <div key={test._id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] bg-blue-50 text-blue-600 px-2.5 py-1 rounded-md font-bold tracking-wider uppercase">{test.category || "SSC"}</span>
                    <span className="text-xs text-slate-400 font-bold font-mono">{test.duration} Mins</span>
                  </div>
                  <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-all mb-1 text-base leading-snug">{test.title}</h3>
                  <p className="text-xs text-slate-400 font-semibold mb-4">Total Questions Added: {test.totalQuestions || 0}</p>
                </div>
                
                <button 
                  onClick={() => window.location.href = `/test/${test._id}`}
                  className="w-full bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-sm group-hover:shadow-blue-100 uppercase tracking-wider"
                >
                  Start Practice Test 🚀
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="text-center py-4 text-slate-400 font-medium text-xs bg-white border-t border-slate-200">
        &copy; 2026 TheMockMaster Admin Architecture Panel Engine.
      </footer>
    </div>
  );
}