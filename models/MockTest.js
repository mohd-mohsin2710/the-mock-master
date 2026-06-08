import mongoose from "mongoose";

const MockTestSchema = new mongoose.Schema(
  {
    title: { 
      type: String, 
      required: true, 
      trim: true // e.g., "SSC CGL 2026 Tier-1 Mock 01"
    },
    category: { 
      type: String, 
      required: true, 
      default: "CGL" // CHSL, MTS, CPO etc.
    },
    duration: { 
      type: Number, 
      required: true, 
      default: 60 // Time minutes mein (Standard 60 minutes)
    },
    totalQuestions: { 
      type: Number, 
      required: true, 
      default: 100 
    },
    positiveMarks: { 
      type: Number, 
      required: true, 
      default: 2 // Har sahi question ke +2 marks
    },
    negativeMarks: { 
      type: Number, 
      required: true, 
      default: 0.5 // Har galat question ke -0.5 marks
    },
    isActive: { 
      type: Boolean, 
      default: true // Kya bache is test ko abhi live de sakte hain?
    }
  },
  { timestamps: true }
);

export default mongoose.models.MockTest || mongoose.model("MockTest", MockTestSchema);