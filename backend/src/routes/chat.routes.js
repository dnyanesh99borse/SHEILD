
import express from "express";
import { chatController } from "../controllers/chat.controller.js";

const router = express.Router();

// Sakhi AI conversation endpoint
router.post("/", chatController);

export default router;
