import { Router } from "express";
import statsRoutes from "@/modules/stats/stats.routes";
import activityRoutes from "@/modules/activity/activity.routes";
import reviewRoutes from "@/modules/reviews/review.routes";
import quizRoutes from "@/modules/quizzes/quiz.routes";
import achievementRoutes from "@/modules/achievement/achievement.routes";
import learningPathRoutes from "@/modules/learning-paths/learning-path.routes";
import topicRoutes from "@/modules/topics/topic.routes";
import lessonRoutes from "@/modules/lesson/lesson.routes";
import quizResultRoutes from "@/modules/quiz-result/quiz-result.routes";
import userProgressRoutes from "@/modules/user-progress/user-progress.routes";

const router = Router();

router.use("/stats", statsRoutes);
router.use("/activity", activityRoutes);
router.use("/reviews", reviewRoutes);
router.use("/achievements", achievementRoutes);
router.use("/quizzes", quizRoutes);
router.use("/quiz-result", quizResultRoutes);
router.use("/achievements", achievementRoutes);
router.use("/topics", topicRoutes);
router.use("/lessons", lessonRoutes);
router.use("/learning-paths", learningPathRoutes);
router.use("/user-progress", userProgressRoutes);

export default router;
