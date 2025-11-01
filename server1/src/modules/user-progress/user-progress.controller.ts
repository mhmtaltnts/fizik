// controllers/userProgress.controller.ts
import { Request, Response } from "express";
import { UserProgressService } from "./user-progress.service";
import { UpdateProgressParams } from "./types/userProgress.types";

export class UserProgressController {
  static async getUserProgress(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const progress = await UserProgressService.getOrCreateUserProgress(
        userId
      );
      res.json(progress);
    } catch (error) {
      console.error("Get user progress error:", error);
      res.status(500).json({ error: "Failed to fetch user progress" });
    }
  }

  static async updateProgress(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const params: UpdateProgressParams = req.body;

      // Validation
      if (!params.action) {
        return res.status(400).json({ error: "Action is required" });
      }

      const updatedProgress = await UserProgressService.updateUserProgress(
        userId,
        params
      );
      res.json(updatedProgress);
    } catch (error) {
      console.error("Update progress error:", error);
      res.status(500).json({ error: "Failed to update progress" });
    }
  }

  static async getLeaderboard(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const leaderboard = await UserProgressService.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error) {
      console.error("Get leaderboard error:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  }

  static async getUserStats(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const stats = await UserProgressService.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Get user stats error:", error);
      res.status(500).json({ error: "Failed to fetch user statistics" });
    }
  }

  static async canAttemptQuiz(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { quizId, maxAttempts = 3 } = req.body;

      if (!userId || !quizId) {
        return res
          .status(400)
          .json({ error: "User ID and quiz ID are required" });
      }

      const progress = await UserProgressService.getOrCreateUserProgress(
        userId
      );
      const canAttempt =
        progress.completedQuizzes.filter((quiz: any) => quiz._id === quizId)
          .length < maxAttempts;

      res.json({ canAttempt, attemptsUsed: progress.completedQuizzes.length });
    } catch (error) {
      console.error("Check quiz attempt error:", error);
      res
        .status(500)
        .json({ error: "Failed to check quiz attempt eligibility" });
    }
  }
}
