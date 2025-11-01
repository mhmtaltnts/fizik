import express from "express";
import {
  getTeacherStats,
  getTeacherStudents,
  getTeacherLessons,
  getTeacherQuizzes,
  getStudentProgress,
} from "../controllers/teacherController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// @route   GET /api/teacher/stats
// @desc    Get teacher statistics
// @access  Private
router.get("/stats", protect, authorize(["teacher", "admin"]), getTeacherStats);

// @route   GET /api/teacher/students
// @desc    Get teacher's students
// @access  Private
router.get(
  "/students",
  protect,
  authorize(["teacher", "admin"]),
  getTeacherStudents
);

// @route   GET /api/teacher/lessons
// @desc    Get teacher's lessons
// @access  Private
router.get(
  "/lessons",
  protect,
  authorize(["teacher", "admin"]),
  getTeacherLessons
);

// @route   GET /api/teacher/quizzes
// @desc    Get teacher's quizzes
// @access  Private
router.get(
  "/quizzes",
  protect,
  authorize(["teacher", "admin"]),
  getTeacherQuizzes
);

// @route   GET /api/teacher/student-progress/:studentId
// @desc    Get student progress for teacher
// @access  Private
router.get(
  "/student-progress/:studentId",
  protect,
  authorize(["teacher", "admin"]),
  getStudentProgress
);

export default router;
