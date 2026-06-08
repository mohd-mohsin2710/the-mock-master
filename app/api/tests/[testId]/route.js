import connectDB from "../../../../lib/mongodb"; 
import ExamQuestion from "../../../../models/Question"; 
import MockTest from "../../../../models/MockTest";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    await connectDB();

    // 🌟 UPGRADE FIX: Next.js 16 ke mutabik params ko await kar ke unwrap kiya
    const resolvedParams = await params;
    const { testId } = resolvedParams;

    // 1. Check karo kya test register hai
    const testInfo = await MockTest.findById(testId);
    if (!testInfo) {
      return NextResponse.json({ success: false, error: "Mock Test wrapper profile not found" }, { status: 404 });
    }

    // 2. Us testId ke saare questions database se uthao
    const questions = await ExamQuestion.find({ mockTestId: testId }).sort({ section: 1 });

    return NextResponse.json({
      success: true,
      testDetails: {
        title: testInfo.title,
        duration: testInfo.duration,
        positiveMarks: testInfo.positiveMarks,
        negativeMarks: testInfo.negativeMarks
      },
      questions: questions
    });

  } catch (error) {
    console.error("⛔ LIVE SYSTEM FETCH EXCEPTION:", error);
    return NextResponse.json({ success: false, error: "Internal operational channel block." }, { status: 500 });
  }
}