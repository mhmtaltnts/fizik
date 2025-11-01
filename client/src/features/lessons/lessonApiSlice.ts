import { apiSlice } from "../../store/api/apiSlice";

export const lessonApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all lessons with filtering/pagination
    getLessons: builder.query({
      query: (params) => ({
        url: "/lessons",
        params: {
          page: params?.page,
          limit: params?.limit,
          search: params?.search,
          topic: params?.topicId,
          difficulty: params?.difficulty,
          isPublished: params?.isPublished,
          sortBy: params?.sortBy,
          sortOrder: params?.sortOrder,
        },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }: { id: string }) => ({
                type: "Lesson",
                id,
              })),
              { type: "Lesson", id: "LIST" },
            ]
          : [{ type: "Lesson", id: "LIST" }],
    }),

    // Get single lesson by ID
    getLessonById: builder.query({
      query: (id) => `/lessons/${id}`,
      providesTags: (result, error, id) => [{ type: "Lesson", id }],
    }),

    // Create new lesson
    createLesson: builder.mutation({
      query: (lessonData) => ({
        url: "/lessons",
        method: "POST",
        body: lessonData,
      }),
      invalidatesTags: [{ type: "Lesson", id: "LIST" }],
    }),

    // Update lesson
    updateLesson: builder.mutation({
      query: ({ id, ...lessonData }) => ({
        url: `/lessons/${id}`,
        method: "PUT",
        body: lessonData,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Lesson", id },
        { type: "Lesson", id: "LIST" },
      ],
    }),

    // Update publish status
    updateLessonPublishStatus: builder.mutation({
      query: ({ id, isPublished }) => ({
        url: `/lessons/${id}/publish`,
        method: "PATCH",
        body: { isPublished },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Lesson", id },
        { type: "Lesson", id: "LIST" },
      ],
    }),

    // Delete lesson
    deleteLesson: builder.mutation({
      query: (id) => ({
        url: `/lessons/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Lesson", id },
        { type: "Lesson", id: "LIST" },
      ],
    }),

    // Complete lesson
    completeLesson: builder.mutation({
      query: (id) => ({
        url: `/lessons/${id}/complete`,
        method: "POST",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Lesson", id },
        { type: "Progress" },
        { type: "User" },
      ],
    }),

    // Get lessons by topic
    getLessonsByTopic: builder.query({
      query: (topicId) => `/lessons/topic/${topicId}`,
      providesTags: (result, error, topicId) => [
        { type: "Lesson", id: `TOPIC-${topicId}` },
      ],
    }),
  }),
});

export const {
  useGetLessonsQuery,
  useGetLessonByIdQuery,
  useCreateLessonMutation,
  useUpdateLessonMutation,
  useUpdateLessonPublishStatusMutation,
  useDeleteLessonMutation,
  useCompleteLessonMutation,
  useGetLessonsByTopicQuery,
  useLazyGetLessonsQuery,
  useLazyGetLessonByIdQuery,
} = lessonApiSlice;
