import { apiSlice } from "@/store/api/apiSlice";
export const quizApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Tüm quizleri getir
    getQuizzes: builder.query({
      query: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return `/quizzes?${queryString}`;
      },
      providesTags: ["Quiz"],
    }),

    // Tek quiz getir
    getQuiz: builder.query({
      query: (id) => `/quizzes/${id}`,
      providesTags: (result, error, id) => [{ type: "Quiz", id }],
    }),

    // Quiz oluştur
    createQuiz: builder.mutation({
      query: (quizData) => ({
        url: "/quizzes",
        method: "POST",
        body: quizData,
      }),
      invalidatesTags: ["Quiz"],
    }),

    // Quiz güncelle
    updateQuiz: builder.mutation({
      query: ({ id, ...quizData }) => ({
        url: `/quizzes/${id}`,
        method: "PUT",
        body: quizData,
      }),
      invalidatesTags: ["Quiz"],
    }),

    // Quiz sil
    deleteQuiz: builder.mutation({
      query: (id) => ({
        url: `/quizzes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Quiz"],
    }),

    // Quiz başlat
    startQuiz: builder.mutation({
      query: (id) => ({
        url: `/quizzes/${id}/start`,
        method: "POST",
      }),
      invalidatesTags: ["QuizResult"],
    }),

    // Quiz gönder
    submitQuiz: builder.mutation({
      query: ({ id, answers }) => ({
        url: `/quizzes/${id}/submit`,
        method: "POST",
        body: { answers },
      }),
      invalidatesTags: ["QuizResult", "Progress", "User"],
    }),

    // Quiz sonuçlarını getir
    getQuizResults: builder.query({
      query: (quizId) => `/quizzes/${quizId}/results`,
      providesTags: ["QuizResult"],
    }),
  }),
});

export const {
  useGetQuizzesQuery,
  useGetQuizQuery,
  useCreateQuizMutation,
  useUpdateQuizMutation,
  useDeleteQuizMutation,
  useStartQuizMutation,
  useSubmitQuizMutation,
  useGetQuizResultsQuery,
} = quizApi;
