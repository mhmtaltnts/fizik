// hooks/useQuizzes.ts
import { useState } from "react";
import {
  useGetQuizzesQuery,
  useGetQuizQuery,
  useCreateQuizMutation,
  useUpdateQuizMutation,
  useDeleteQuizMutation,
  useGetQuizResultsQuery,
} from "../apiSlice/quizApiSlice";
import { Quiz, QuizFiltersType as QuizFilters } from "../types";

export const useQuizzes = (filters?: QuizFilters) => {
  const [page, setPage] = useState(1);

  const {
    data: quizzesData,
    isLoading,
    error,
    refetch,
  } = useGetQuizzesQuery({
    page,
    limit: 10,
    ...filters,
  });

  const [createQuiz, { isLoading: isCreating }] = useCreateQuizMutation();
  const [updateQuiz, { isLoading: isUpdating }] = useUpdateQuizMutation();
  const [deleteQuiz, { isLoading: isDeleting }] = useDeleteQuizMutation();

  return {
    quizzes: quizzesData?.data || [],
    pagination: quizzesData?.pagination,
    isLoading,
    isCreating,
    isUpdating,
    isDeleting,
    error,
    page,
    setPage,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    refetch,
  };
};

export const useQuiz = (id: string) => {
  const { data, isLoading, error } = useGetQuizQuery(id);

  return {
    quiz: data?.data,
    isLoading,
    error,
  };
};
