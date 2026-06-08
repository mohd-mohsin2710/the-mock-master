import connectDB from '../../../lib/mongodb';
import Question from '../../../models/Question';
import Result from '../../../models/Result'; // Naya model import kiya
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    await connectDB();
    const { mockTestId, responses } = await request.json();

    const testInfo = await MockTest.findById(mockTestId);
    if (!testInfo) {
      return NextResponse.json({ success: false, error: "Test context missing." }, { status: 404 });
    }

    const positiveMark = testInfo.positiveMarks || 2;
    const negativeMark = testInfo.negativeMarks || 0.5;

    // Fetch all true master answers for cross verification
    const dbQuestions = await ExamQuestion.find({ mockTestId });

    let totalScore = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let skippedCount = 0;

    dbQuestions.forEach((q) => {
      const studentAns = responses[q._id.toString()];

      if (!studentAns || !studentAns.selectedOption || studentAns.selectedOption === "") {
        skippedCount++;
      } else if (studentAns.selectedOption.toString().trim().toUpperCase() === q.correctAnswer.toString().trim().toUpperCase()) {
        correctCount++;
        totalScore += positiveMark;
      } else {
        incorrectCount++;
        totalScore -= negativeMark;
      }
    });

    // 🌟 MOCK PRE-SAVE RECORD RESPONSE: Abhi ke liye hum safe static/dynamic dummy tracking dynamic ID de rahe hain jo result page consume karega
    const generatedResultId = "res_" + Math.random().toString(36).substring(2, 10);

    return NextResponse.json({
      success: true,
      resultId: generatedResultId,
      summary: {
        score: totalScore,
        correct: correctCount,
        incorrect: incorrectCount,
        skipped: skippedCount
      }
    });

  } catch (error) {
    console.error("Evaluation error:", error);
    return NextResponse.json({ success: false, error: "Calculation drop exception" }, { status: 500 });
  }
}