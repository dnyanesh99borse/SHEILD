
import { generateSakhiResponse } from "../services/gemini.service.js";

/*
=========================================================
 SAKHI AI - CHAT CONTROLLER
=========================================================
*/

export async function chatController(req, res) {
  try {
    const { message, history = [] } = req.body;

    // Validate user message
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid message.",
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        success: false,
        error: "Your message is too long. Please keep it under 4000 characters.",
      });
    }

    // Validate conversation history
    if (!Array.isArray(history)) {
      return res.status(400).json({
        success: false,
        error: "Invalid conversation history.",
      });
    }

    if (history.length > 12) {
      return res.status(400).json({
        success: false,
        error: "Conversation history limit exceeded. Please start a new conversation.",
      });
    }

    const safeHistory = [];

    for (const item of history) {
      if (
        !item ||
        !["user", "model"].includes(item.role) ||
        typeof item.text !== "string" ||
        !item.text.trim() ||
        item.text.length > 4000
      ) {
        return res.status(400).json({
          success: false,
          error: "Invalid conversation history format.",
        });
      }

      safeHistory.push({
        role: item.role,
        text: item.text.trim(),
      });
    }

    // Generate Sakhi AI response
    const reply = await generateSakhiResponse(
      message.trim(),
      safeHistory
    );

    return res.status(200).json({
      success: true,
      reply,
    });

  } catch (error) {
    console.error("Sakhi AI Controller Error:", error);

    return res.status(500).json({
      success: false,
      error: "Sakhi AI is temporarily unavailable. Please try again shortly.",
    });
  }
}
