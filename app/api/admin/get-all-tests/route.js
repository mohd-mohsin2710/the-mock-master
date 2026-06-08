import connectDB from "../../../../lib/mongodb";
import MockTest from "../../../../models/MockTest";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectDB();
    // Database se saare tests uthao naye waale sabse upar
    const allTests = await MockTest.find({ totalQuestions: { $gt: 0 } }).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, tests: allTests });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Fetching error" }, { status: 500 });
  }
}