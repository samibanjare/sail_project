const express = require("express");
const cors = require("cors");
const employeeService = require("./employeeService");

const app = express();

app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  try {
    const originalMessage = req.body.message || "";
    const userMessage = originalMessage.toLowerCase().trim();

    console.log("Question Received:", userMessage);

    // =========================
    //  GET EMPLOYEE FROM SERVICE
    // =========================
    const employee = await employeeService.getEmployee();

    // =========================
    //  INTENT DETECTION
    // =========================

    const isLeaveQuery = /leave|leaves|vacation|holiday balance/.test(userMessage);
    const isAttendanceQuery = /attendance/.test(userMessage);
    const isDepartmentQuery = /department|team/.test(userMessage);
    const isProfileQuery = /profile|my details|my information/.test(userMessage);

    // =========================
    //  LOGIC
    // =========================

    if (isLeaveQuery) {
      return res.json({
        reply: `You currently have ${employee.leavesRemaining} leaves remaining.`
      });
    }

    if (isAttendanceQuery) {
      return res.json({
        reply: `Your attendance is ${employee.attendance}.`
      });
    }

    if (isDepartmentQuery) {
      return res.json({
        reply: `You belong to the ${employee.department} department.`
      });
    }

    if (isProfileQuery) {
      return res.json({
        reply: `Name: ${employee.name}
Department: ${employee.department}
Attendance: ${employee.attendance}
Leaves Remaining: ${employee.leavesRemaining}`
      });
    }

    // =========================
    //  AI fallback
    // =========================

    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3",
        prompt: `
You are an AI HR assistant chatbot.
Be concise and professional.

User:
${originalMessage}
        `,
        stream: false
      })
    });

    const data = await response.json();

    return res.json({
      reply: data.response
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Server error"
    });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});