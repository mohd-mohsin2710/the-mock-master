import connectDB from "../../../../lib/mongodb";
import ExamQuestion from "../../../../models/Question";
import MockTest from "../../../../models/MockTest";
import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

export async function POST(request) {
  try {
    await connectDB();

    const formData = await request.formData();
    const file = formData.get("file");
    const mockTestId = formData.get("mockTestId");

    // Primary null constraints validation check
    if (!file || !mockTestId) {
      return NextResponse.json({ success: false, error: "Mock Test reference ID and file package are required fields." }, { status: 400 });
    }

    const testExists = await MockTest.findById(mockTestId);
    if (!testExists) {
      return NextResponse.json({ success: false, error: "Target test registration parameters missing in database records." }, { status: 400 });
    }

    // Binary byte streaming parsing channel
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    
    const excelRows = XLSX.utils.sheet_to_json(sheet, { raw: false, defval: "" });

    if (excelRows.length === 0) {
      return NextResponse.json({ success: false, error: "The provided source sheet array is blank." }, { status: 400 });
    }

    // Process rows under strict mapper loops
    const questionsToInsert = excelRows.map((row, index) => {
      
      // Dynamic internal key matching layout engine
      const extractTargetValue = (possibilities) => {
        const structuralKey = Object.keys(row).find(k => 
          possibilities.includes(k.trim().replace(/[^\x20-\x7E]/g, ""))
        );
        return structuralKey ? row[structuralKey] : "";
      };

      const section = extractTargetValue(["Section", "section"]);
      const questionText = extractTargetValue(["QuestionText", "questiontext", "Question"]);
      const optionA = extractTargetValue(["OptionA", "optiona", "A", "a"]);
      const optionB = extractTargetValue(["OptionB", "optionb", "B", "b"]);
      const optionC = extractTargetValue(["OptionC", "optionc", "C", "c"]);
      const optionD = extractTargetValue(["OptionD", "optiond", "D", "d"]);
      const correctAnswer = extractTargetValue(["CorrectAnswer", "correctanswer", "Answer"]).toString().trim().toUpperCase();
      const solutionText = extractTargetValue(["SolutionText", "solutiontext", "Solution"]);

      // Field consistency constraint check
      if (!questionText || !optionA || !correctAnswer) {
        throw new Error(`Row entry index block ${index + 1} has missing naming column data fields.`);
      }

      return {
        mockTestId: mockTestId,
        section: section || "General Awareness",
        questionText: questionText.toString(),
        options: {
          A: optionA.toString(),
          B: optionB.toString(),
          C: optionC.toString(),
          D: optionD.toString()
        },
        correctAnswer: ["A", "B", "C", "D"].includes(correctAnswer) ? correctAnswer : "A",
        solutionText: solutionText ? solutionText.toString() : ""
      };
    });

    // Bulk transactional insert stream pipeline
    await ExamQuestion.insertMany(questionsToInsert);

    // Sync metrics inside target mock template parameters
    await MockTest.findByIdAndUpdate(mockTestId, {
      totalQuestions: testExists.totalQuestions + questionsToInsert.length
    });

    return NextResponse.json({
      success: true,
      message: `Successfully processed and imported ${questionsToInsert.length} questions into "${testExists.title}"! 🚀`
    });

  } catch (error) {
    console.error("⛔ CORE DATA EXTRACTION EXCEPTION:", error.message);
    return NextResponse.json({ success: false, error: error.message || "File parsing error configuration." }, { status: 500 });
  }
}