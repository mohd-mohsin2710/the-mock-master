import mongoose from "mongoose";

const QuestionSchema = new mongoose.Schema(
  {
    mockTestId: { type: mongoose.Schema.Types.ObjectId, ref: "MockTest", required: true },
    section: { type: String, required: true, trim: true },
    questionText: { type: String, required: true },
    options: {
      A: { type: String, required: true },
      B: { type: String, required: true },
      C: { type: String, required: true },
      D: { type: String, required: true }
    },
    correctAnswer: { type: String, required: true, uppercase: true, enum: ["A", "B", "C", "D"] },
    solutionText: { type: String, default: "" }
  },
  { timestamps: true }
);

QuestionSchema.index({ mockTestId: 1, section: 1 });

// 🔥 REGISTER TARGET AS ExamQuestion ONLY
export default mongoose.models.ExamQuestion || mongoose.model("ExamQuestion", QuestionSchema);