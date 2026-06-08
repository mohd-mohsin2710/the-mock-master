import connectDB from "../../../../lib/mongodb";
import MockTest from "../../../../models/MockTest";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    await connectDB();
    const { title, category, duration, positiveMarks, negativeMarks } = await request.json();

    if (!title) {
      return NextResponse.json({ success: false, error: "Test Title is required" }, { status: 400 });
    }

    const newTest = await MockTest.create({
      title,
      category: category || "CGL",
      duration: duration || 60,
      totalQuestions: 0, // Shuru mein 0, bulk upload hone par automatic badhega
      positiveMarks: positiveMarks || 2,
      negativeMarks: negativeMarks || 0.5
    });

    return NextResponse.json({ success: true, testId: newTest._id, message: "Mock Test wrapper created successfully!" });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}