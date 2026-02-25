import React, { useState, useEffect } from "react";
import "./StudyPal.css";

export default function StudyPal() {
  const [activeTab, setActiveTab] = useState("chat");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [studyHours, setStudyHours] = useState("");
  const [marks, setMarks] = useState("");

  useEffect(() => {
    setInput("");
    setOutput("");
    setStudyHours("");
    setMarks("");
  }, [activeTab]);

  const safeEvaluate = (expression) => {
    try {
      if (!/^[0-9+\-*/().%<>=!\s]+$/.test(expression))
        return "Invalid characters detected.";

      const result = Function(`"use strict"; return (${expression})`)();
      return `Result: ${result}`;
    } catch {
      return "Invalid mathematical expression.";
    }
  };

  const generateResponse = () => {
    const text = input.toLowerCase();

    // CHAT
    if (activeTab === "chat") {
      if (!text) return "Type something to start chatting.";
      if (text.includes("html"))
        return "HTML structures web pages using elements like <div>, <p>, and <h1>.";
      if (text.includes("react"))
        return "React is a component-based JavaScript library for UI development.";
      if (text.includes("exam"))
        return "Plan revision sessions and focus on weak topics first.";
      return "Interesting! Tell me more so I can assist better.";
    }

    // SOLVE
    if (activeTab === "solve") {
      if (!input.trim())
        return "Enter any valid expression like (25 * 8) % 3 or 10 > 5";
      return safeEvaluate(input);
    }

    // SUMMARIZE
    if (activeTab === "summarize") {
      if (!input.trim()) return "Paste a paragraph to summarize.";

      const sentences = input
        .split(/(?<=[.!?])\s+/)
        .filter((s) => s.length > 20);

      if (sentences.length < 2)
        return "Please provide a longer paragraph.";

      const summary = sentences.slice(0, 3);

      return `📌 Summary:

• ${summary[0].trim()}
• ${summary[1]?.trim() || ""}
${summary[2] ? `• ${summary[2].trim()}` : ""}

🎯 Main Idea:
${summary[0].trim()}`;
    }

    // MOTIVATION
    if (activeTab === "motivation") {
      if (!text) return "Tell me how you feel.";
      if (text.includes("tired"))
        return "Rest for 10 minutes, hydrate, and continue strong 💪";
      if (text.includes("fail"))
        return "Every failure is a step toward success.";
      return "Stay consistent. Progress takes time.";
    }

    // FEEDBACK
    if (activeTab === "feedback") {
      const hours = parseFloat(studyHours);
      const score = parseFloat(marks);

      if (!hours || !score)
        return "Enter Study Hours and Marks to generate report.";

      let grade =
        score >= 90
          ? "A+"
          : score >= 75
          ? "A"
          : score >= 60
          ? "B"
          : score >= 50
          ? "C"
          : "Needs Improvement";

      let effort =
        hours < 2
          ? "Low Study Time"
          : hours < 4
          ? "Moderate Study Effort"
          : "High Dedication";

      return `📊 Study Performance Report

Study Hours: ${hours}
Marks: ${score}
Grade: ${grade}
Effort Level: ${effort}

Recommendation:
Maintain consistency and revise weak subjects regularly.`;
    }
  };

  return (
    <div className="studypal-wrapper">
      <div className="studypal-card">
        <h1>StudyPal – Smart Study Assistant 🤖</h1>

        <div className="tabs">
          {["chat", "solve", "summarize", "motivation", "feedback"].map(
            (tab) => (
              <button
                key={tab}
                className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.toUpperCase()}
              </button>
            )
          )}
        </div>

        <div className="content">
          {activeTab !== "feedback" && (
            <textarea
              placeholder="Type your input here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          )}

          {activeTab === "feedback" && (
            <div className="feedback-form">
              <input
                type="number"
                placeholder="Enter Study Hours"
                value={studyHours}
                onChange={(e) => setStudyHours(e.target.value)}
              />
              <input
                type="number"
                placeholder="Enter Marks"
                value={marks}
                onChange={(e) => setMarks(e.target.value)}
              />
            </div>
          )}

          <button
            className="analyze-btn"
            onClick={() => setOutput(generateResponse())}
          >
            Analyze
          </button>

          {output && (
            <div className="output-box">
              {output}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}