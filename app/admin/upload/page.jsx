"use client";
import { useState } from "react";
import { toast } from "react-toastify";
import Logo from "../../../components/Logo";

export default function AdminUploadPage() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("CGL");
  const [duration, setDuration] = useState(60);
  
  const [createdTestId, setCreatedTestId] = useState("");
  const [file, setFile] = useState(null);
  const [step, setStep] = useState(1); 

  // PHASE 1: Mock Test Wrapper Setup Execution
  const handleCreateTest = async (e) => {
    e.preventDefault();
    if (!title.trim()) return toast.error("Please enter a valid test title.");

    const loadToast = toast.info("Initializing mock test parameters on MongoDB...", { autoClose: false });

    try {
      const res = await fetch("/api/admin/create-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, duration }),
      });
      const data = await res.json();
      toast.dismiss(loadToast);

      if (data.success) {
        setCreatedTestId(data.testId);
        setStep(2); 
        toast.success("Mock Test profile allocated! Proceed to file attachments.");
      } else {
        toast.error(data.error || "Initialization failed.");
      }
    } catch (err) {
      toast.dismiss(loadToast);
      toast.error("Network or database handshake error.");
    }
  };

  // PHASE 2: Multi-part Form Data Parsing File Stream
  const handleExcelUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error("Please mount a valid Excel or CSV file matrix first.");

    const loadToast = toast.info("Processing data sheets & running transactional batch query...", { autoClose: false });

    const formData = new FormData();
    formData.append("file", file);
    formData.append("mockTestId", createdTestId);

    try {
      const res = await fetch("/api/admin/upload-questions", {
        method: "POST",
        body: formData, 
      });
      const data = await res.json();
      toast.dismiss(loadToast);

      if (data.success) {
        toast.success(data.message, { autoClose: 6000 });
        // Complete full circuit state resets
        setTitle("");
        setFile(null);
        setCreatedTestId("");
        setStep(1);
      } else {
        toast.error(data.error || "Bulk upload operation dropped.");
      }
    } catch (err) {
      toast.dismiss(loadToast);
      toast.error("Internal processing channel interrupted.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Navbar Administration Command Center */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Logo className="w-10 h-10" />
          <div className="h-6 w-[1px] bg-slate-200"></div>
          <h1 className="font-bold text-slate-800 text-sm md:text-base">
            TheMockMaster — Central Admin Panel
          </h1>
        </div>
        <span className="text-xs font-bold bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full tracking-wider uppercase">
          Bulk Insertion Core
        </span>
      </header>

      {/* Primary Control Base */}
      <main className="max-w-xl w-full mx-auto p-6 bg-white border border-slate-200 my-10 rounded-2xl shadow-sm">
        <div className="mb-6 border-b border-slate-100 pb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Dynamic Excel Data Pump</h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Stream multiple sections, options, answers and explanations instantly.</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-black text-blue-600 bg-blue-50/60 px-2.5 py-1 rounded-lg">Step {step}/2</span>
          </div>
        </div>

        {/* STEP 1 CONTAINER: TEST GENERATION */}
        {step === 1 && (
          <form onSubmit={handleCreateTest} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Mock Paper Profile Name</label>
              <input type="text" required placeholder="e.g., SSC CGL 2026 Tier-1 Premium Mock 01" className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-semibold text-slate-800 text-sm transition-all" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Exam Type Reference</label>
                <select className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-bold text-slate-700 text-sm transition-all" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="CGL">SSC CGL</option>
                  <option value="CHSL">SSC CHSL</option>
                  <option value="MTS">SSC MTS</option>
                  <option value="CPO">SSC CPO</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 ml-1">Allowed Duration (Mins)</label>
                <input type="number" required className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-bold text-slate-800 text-sm transition-all" value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
              </div>
            </div>

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-100 transition-all active:scale-95 text-sm uppercase tracking-wider">
              Verify Parameters & Initialize Matrix
            </button>
          </form>
        )}

        {/* STEP 2 CONTAINER: CSV/XLSX BINARY HANDLER */}
        {step === 2 && (
          <form onSubmit={handleExcelUpload} className="space-y-4">
            <div className="bg-blue-50/40 border border-dashed border-blue-200 p-4 rounded-xl mb-4 text-xs font-semibold text-blue-700 leading-relaxed">
              <strong>Target ID Active:</strong> Paper allocated inside database records. Mount your sheet layout with standard header schemas now.
            </div>

            <div className="relative border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-8 flex flex-col items-center justify-center bg-slate-50 transition-all cursor-pointer group">
              <input type="file" required accept=".xlsx, .xls, .csv" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => setFile(e.target.files[0])} />
              <svg className="w-12 h-12 text-slate-300 group-hover:text-blue-500 transition-all mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-all">
                {file ? file.name : "Choose or Drop Exam Dataset Sheet"}
              </p>
              <p className="text-xs text-slate-400 font-medium mt-1">Strictly supports structured text matrix files (.csv / .xlsx)</p>
            </div>

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)} className="w-1/3 border border-slate-200 text-slate-500 hover:bg-slate-50 font-bold py-4 rounded-xl text-xs uppercase tracking-wider transition-all">
                Alter Specs
              </button>
              <button type="submit" className="w-2/3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-100 transition-all active:scale-95 text-sm uppercase tracking-wider">
                Fire Core Bulk Parser
              </button>
            </div>
          </form>
        )}
      </main>

      <footer className="text-center py-4 text-slate-400 font-medium text-xs border-t border-slate-100 bg-white">
        &copy; 2026 TheMockMaster Admin Architecture Panel Engine.
      </footer>
    </div>
  );
}