"use client";

import { useState, useEffect, use } from "react";
import Logo from "../../../components/Logo"; 

export default function Home({ params }) {
  const resolvedParams = use(params);
  const targetTestId = resolvedParams.testId;

  // ==================== STATES MANAGEMENT ====================
  const [currentSection, setCurrentSection] = useState("Reasoning");
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);

  // Database Connection States
  const [sections, setSections] = useState([]);
  const [questions, setQuestions] = useState({});
  const [loading, setLoading] = useState(true);
  const [testMetaData, setTestMetaData] = useState(null);

  const [responses, setResponses] = useState({});
  const [timeLeft, setTimeLeft] = useState(3600);
  const [isHydrated, setIsHydrated] = useState(false);

  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const activeQuestions = questions[currentSection] || [];
  const currentQuestion = activeQuestions[currentQuestionIdx];

  // 🌟 STRICT REAL-TIME COUNTERS
  const attemptedInSection = activeQuestions.filter(
    (q) => responses[q._id]?.status === "answered" || responses[q._id]?.status === "review"
  ).length;

  const totalRealAttempted = Object.values(responses).filter(
    (r) => r.status === "answered" || r.status === "review"
  ).length;

  // Handle Submit Test Core Logic
  const handleSubmitTest = async () => {
    setShowSubmitModal(false);
    try {
      const res = await fetch("/api/submit-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          mockTestId: targetTestId, 
          responses 
        }),
      });

      const result = await res.json();

      if (result.success) {
        // Clear local cache channels
        localStorage.removeItem("mock_responses");
        localStorage.removeItem("mock_timer");
        
        // 🌟 SAFETY REDIRECT OVERRIDE: Jab tak hum Result page nahi banate, bache ko scorecard alert pehle dikhega!
        alert(`🎉 Test Submitted Successfully!\n\nScore: ${result.summary.score}\nCorrect Answers: ${result.summary.correct}\nIncorrect Answers: ${result.summary.incorrect}\nSkipped: ${result.summary.skipped}\n\nClick OK to return to Home Page.`);
        
        window.location.href = "/";
      }
    } catch (error) {
      console.error("Error submitting test:", error);
    }
  };

  // ==================== EFFECTS (DATA FETCHING & PORTAL LOGIC) ====================

  useEffect(() => {
    async function fetchQuestions(targetId) {
      if (!targetId) return;
      try {
        const res = await fetch(`/api/tests/${targetId}`);
        const result = await res.json();

        if (result.success && result.questions.length > 0) {
          setTestMetaData(result.testDetails);
          setTimeLeft(result.testDetails.duration * 60);

          const groupedQuestions = {};
          const uniqueSections = [];

          result.questions.forEach((q) => {
            if (!groupedQuestions[q.section]) {
              groupedQuestions[q.section] = [];
              uniqueSections.push(q.section);
            }
            groupedQuestions[q.section].push(q);
          });

          setSections(uniqueSections);
          setQuestions(groupedQuestions);
          
          if (uniqueSections.length > 0) {
            setCurrentSection(uniqueSections[0]);
          }
        }
      } catch (error) {
        console.error("Frontend fetching channel error:", error);
      } finally {
        setLoading(false);
      }
    }

    if (targetTestId) {
      fetchQuestions(targetTestId);
    }
  }, [targetTestId]);

  useEffect(() => {
    if (loading) return; 
    const savedResponses = localStorage.getItem("mock_responses");
    const savedTimer = localStorage.getItem("mock_timer");

    if (savedResponses) {
      setResponses(JSON.parse(savedResponses));
    }
    if (savedTimer) {
      setTimeLeft(parseInt(savedTimer, 10));
    }
    setIsHydrated(true);
  }, [loading]);

  useEffect(() => {
    if (isHydrated && Object.keys(responses).length > 0) {
      localStorage.setItem("mock_responses", JSON.stringify(responses));
    }
  }, [responses, isHydrated]);

  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem("mock_timer", timeLeft.toString());
    }
  }, [timeLeft, isHydrated]);

  useEffect(() => {
    if (!isHydrated || timeLeft <= 0) return;

    const timerId = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft, isHydrated]);

  // ==================== NAVIGATION & BUTTON LOGICS ====================

  const moveToNextQuestion = () => {
    if (sections.length === 0) return;
    const currentSectionIdx = sections.indexOf(currentSection);

    // Ensure status initializes if completely untouched
    if (!responses[currentQuestion._id]) {
      setResponses((prev) => ({
        ...prev,
        [currentQuestion._id]: { selectedOption: null, status: "not_answered" }
      }));
    }

    if (currentQuestionIdx < activeQuestions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      if (currentSectionIdx < sections.length - 1) {
        const nextSection = sections[currentSectionIdx + 1];
        setCurrentSection(nextSection);
        setCurrentQuestionIdx(0);
      } else {
        setCurrentSection(sections[0]);
        setCurrentQuestionIdx(0);
      }
    }
  };

  const handleOptionSelect = (key) => {
    if (!currentQuestion) return;
    
    const isAlreadySelected = responses[currentQuestion._id]?.selectedOption === key;

    if (isAlreadySelected) {
      // 🌟 TRIGGER AUTO UNSELECT: Dobara click karne par clear response trigger hoga
      setResponses((prev) => ({
        ...prev,
        [currentQuestion._id]: { selectedOption: null, status: "not_answered" }
      }));
    } else {
      // Direct update response state layout on selection matrix instantly
      setResponses((prev) => ({
        ...prev,
        [currentQuestion._id]: { selectedOption: key, status: "not_answered" } // status change will finalize on save next
      }));
    }
  };

  const handleSaveNext = () => {
    if (!currentQuestion) return;

    const currentSelection = responses[currentQuestion._id]?.selectedOption || null;
    const finalStatus = currentSelection ? "answered" : "not_answered";

    setResponses((prev) => ({
      ...prev,
      [currentQuestion._id]: { selectedOption: currentSelection, status: finalStatus },
    }));

    moveToNextQuestion();
  };

  const handleMarkReview = () => {
    if (!currentQuestion) return;

    const currentSelection = responses[currentQuestion._id]?.selectedOption || null;

    setResponses((prev) => ({
      ...prev,
      [currentQuestion._id]: { selectedOption: currentSelection, status: "review" },
    }));

    moveToNextQuestion();
  };

  const handleClear = () => {
    if (!currentQuestion) return;
    setResponses((prev) => ({
      ...prev,
      [currentQuestion._id]: { selectedOption: null, status: "not_answered" }
    }));
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-100 text-xl font-bold">
        Assembling Live Mock Questions... ⏳
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f1f5f9] flex flex-col select-none font-sans text-gray-800">
      {/* ==================== 1. TOP HEADER ==================== */}
      <header className="bg-[#1e293b] text-white h-14 px-4 flex justify-between items-center shadow-md border-b border-[#334155]">
        <div className="flex items-center gap-3">
          <Logo className="w-10 h-10 brightness-110" />
          <div className="h-6 w-px bg-slate-600 hidden sm:block"></div>
          <h1 className="font-bold text-sm md:text-base tracking-wide text-slate-200">
            {testMetaData ? testMetaData.title : "SSC CGL Live Portal"}
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-[#0f172a] px-3 py-1.5 rounded-md border border-[#334155] text-amber-400 font-mono font-bold text-sm md:text-base shadow-inner">
            Time Left: <span className="text-white">{isHydrated ? formatTime(timeLeft) : "00:00"}</span>
          </div>

          <div className="flex items-center gap-2.5 border-l border-slate-600 pl-4 sm:flex">
            <div className="text-right">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Candidate</p>
              <p className="text-xs font-bold text-slate-200">Mohammad Mohsin</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-600 border border-slate-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              MM
            </div>
          </div>
        </div>
      </header>

      {/* ==================== 2. SECTION TABS BAR ==================== */}
      <div className="bg-[#e2e8f0] border-b border-slate-300 px-4 pt-1 flex gap-1 overflow-x-auto text-xs font-bold ">
        {sections.map((section) => (
          <button
            key={section}
            onClick={() => {
              setCurrentSection(section);
              setCurrentQuestionIdx(0);
            }}
            className={`px-4 py-2.5 rounded-t-md transition-all ${
              currentSection === section
                ? "bg-[#ffffff] text-[#1e293b] border-t-2 border-[#1e293b] shadow-sm"
                : "bg-transparent text-slate-600 hover:bg-slate-200/60"
            }`}
          >
            {section}
          </button>
        ))}
      </div>

      {/* ==================== 3. MAIN PORTAL (Split View) ==================== */}
      <div className="flex flex-1 flex-col md:flex-row overflow-hidden">
        <div className="flex-1 bg-white flex flex-col justify-between overflow-y-auto border-r border-slate-200">
          {currentQuestion ? (
            <div className="p-4 md:p-6 flex-1">
              <div className="border-b border-slate-200 pb-3 mb-4 flex justify-between items-center">
                <span className="font-extrabold text-slate-700 text-sm bg-slate-100 border border-slate-200 px-3 py-1 rounded-md">
                  Question No. {currentQuestionIdx + 1}
                </span>
                <div className="flex gap-2 text-[11px] font-bold">
                  <span className="text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded">
                    Correct: +{testMetaData?.positiveMarks || 2.0}
                  </span>
                  <span className="text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                    Incorrect: -{testMetaData?.negativeMarks || 0.5}
                  </span>
                </div>
              </div>

              <div className="text-slate-800 font-medium mb-6 text-sm md:text-base leading-relaxed whitespace-pre-line">
                {currentQuestion.questionText}
              </div>

              <div className="space-y-3 max-w-2xl">
                {["A", "B", "C", "D"].map((key) => {
                  const optionText = currentQuestion.options[key];
                  if (!optionText) return null;

                  const isChecked = responses[currentQuestion._id]?.selectedOption === key;

                  return (
                    <div
                      key={key}
                      onClick={() => handleOptionSelect(key)}
                      className={`flex items-center gap-3 p-3.5 border rounded-lg hover:cursor-pointer transition-all shadow-sm border-l-4 ${
                        isChecked
                          ? "bg-blue-50/50 border-blue-500 border-l-blue-600"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={currentQuestion._id}
                        value={key}
                        checked={isChecked}
                        readOnly
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs font-bold text-slate-400 font-mono">{key}.</span>
                      <span className="text-sm text-slate-700 font-medium">{optionText}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-6 text-slate-500">No questions synchronized in this section layer.</div>
          )}

          <div className="bg-slate-50 border-t border-slate-200 p-4 flex flex-wrap gap-2 justify-between text-xs font-bold">
            <div className="flex gap-2">
              <button onClick={handleMarkReview} className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded shadow">
                Mark for Review & Next
              </button>
              <button onClick={handleClear} className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 px-4 py-2.5 rounded shadow-sm">
                Clear Response
              </button>
            </div>
            <button onClick={handleSaveNext} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded shadow tracking-wide">
              Save & Next
            </button>
          </div>
        </div>

        <div className="w-full md:w-80 bg-slate-50 p-4 flex flex-col justify-between border-t md:border-t-0 border-slate-200 overflow-y-auto">
          <div>
            <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-1">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Question Palette</h3>
              <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                Attempted: {attemptedInSection} / {activeQuestions.length}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2.5 p-1 max-h-70 overflow-y-auto">
              {activeQuestions.map((q, i) => {
                const qStatus = responses[q._id]?.status;
                let btnClass = "bg-white text-slate-700 border-slate-300 hover:bg-slate-100";

                if (qStatus === "answered") btnClass = "bg-green-600 text-white border-green-700";
                if (qStatus === "not_answered") btnClass = "bg-red-500 text-white border-red-600";
                if (qStatus === "review") btnClass = "bg-amber-500 text-white border-amber-600";

                if (currentQuestionIdx === i) btnClass += " ring-2 ring-blue-500 font-black scale-105";

                return (
                  <button
                    key={i}
                    onClick={() => setCurrentQuestionIdx(i)}
                    className={`h-9 w-9 rounded-md text-xs font-bold flex items-center justify-center border shadow-sm transition-all ${btnClass}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-[11px] text-slate-600 font-bold bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 bg-green-600 rounded-sm shadow-sm"></span> Answered
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 bg-red-500 rounded-sm shadow-sm"></span> Not Answered
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 bg-amber-500 rounded-sm shadow-sm"></span> For Review
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 bg-white border border-slate-300 rounded-sm shadow-sm"></span> Not Visited
              </div>
            </div>
            <button onClick={() => setShowSubmitModal(true)} className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold py-3 rounded-lg text-xs shadow-md tracking-wider transition-all uppercase">
              Submit Test
            </button>
          </div>
        </div>
      </div>

      {/* ==================== CUSTOM SUBMIT MODAL ==================== */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setShowSubmitModal(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"></div>
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-slate-200 animate-in fade-in zoom-in duration-200">
            <button onClick={() => setShowSubmitModal(false)} className="absolute top-3 right-4 text-black hover:text-red-600 transition-all text-2xl font-bold p-1">
              &times;
            </button>
            <div className="text-center mt-2">
              <h3 className="text-xl font-bold text-slate-800 mb-2">Final Submission?</h3>
              <p className="text-slate-500 text-sm mb-6">
                You have attempted <span className="font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{totalRealAttempted}</span> questions. Do you want to end the test and see your results?
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowSubmitModal(false)} className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl">
                  Cancel
                </button>
                <button onClick={handleSubmitTest} className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-200">
                  Yes, Submit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}