import { apiSlice } from "./apiSlice";

export const topicApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTopics: builder.query({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            searchParams.append(key, value);
          }
        });
        return `/topics?${searchParams.toString()}`;
      },
      providesTags: ["Topic"],
    }),

    getStats: builder.query({
      query: () => "/topics/stats",
      providesTags: ["TopicStats"],
    }),

    getTopicBySlug: builder.query({
      query: (slug) => `/topics/${slug}`,
      providesTags: (result, error, slug) => [{ type: "Topic", id: slug }],
    }),

    getTopic: builder.query({
      query: (id) => `/topics/${id}`,
      providesTags: (result, error, id) => [{ type: "Topic", id }],
    }),

    getTopicStats: builder.query({
      query: (id) => `/topics/${id}/stats`,
      providesTags: (result, error, id) => [{ type: "TopicStats", id }],
    }),

    getRelatedTopics: builder.query({
      query: (id) => `/topics/${id}/related`,
      providesTags: (result, error, id) => [{ type: "RelatedTopics", id }],
    }),

    getPrerequisites: builder.query({
      query: (id) => `/topics/${id}/prerequisites`,
      providesTags: (result, error, id) => [{ type: "Prerequisites", id }],
    }),

    createView: builder.mutation({
      query: (id) => ({
        url: `/topics/${id}/view`,
        method: "POST",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Topic", id },
        { type: "TopicStats", id },
      ],
    }),

    createTopic: builder.mutation({
      query: (topicData) => ({
        url: "/topics",
        method: "POST",
        body: topicData,
      }),
      invalidatesTags: [{ type: "Topic", id: "LIST" }],
    }),

    updateTopic: builder.mutation({
      query: ({ id, ...topicData }) => ({
        url: `/topics/${id}`,
        method: "PUT",
        body: topicData,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Topic", id },
        { type: "Topic", id: "LIST" },
      ],
    }),

    updateTopicStatus: builder.mutation({
      query: ({ id, isPublished }) => ({
        url: `/topics/${id}/status`,
        method: "PUT",
        body: { isPublished },
      }),
      async onQueryStarted({ id, isPublished }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          apiSlice.util.updateQueryData("getTopicById", id, (draft) => {
            draft.isPublished = isPublished;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
      invalidatesTags: (result, error, { id }) => [
        { type: "Topic", id },
        { type: "Topic", id: "LIST" },
        { type: "TopicStats", id },
      ],
    }),

    deleteTopic: builder.mutation({
      query: (id) => ({
        url: `/topics/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Topic", id },
        { type: "Topic", id: "LIST" },
      ],
    }),
    getSearchSuggestions: builder.query({
      query: (params) => {
        const searchParams = new URLSearchParams(params);
        return `topics/search/suggestions?${searchParams.toString()}`;
      },
      transformResponse: (response) => response.data,
    }),
    // Sınıfa göre üniteler
    getGradeUnits: builder.query({
      query: (grade) => `topics/grade/${grade}/units`,
    }),
  }),
});

export const {
  useGetTopicsQuery,
  useGetTopicQuery,
  useGetStatsQuery,
  useGetTopicBySlugQuery,
  useGetRelatedTopicsQuery,
  useGetPrerequisitesQuery,
  useGetTopicStatsQuery,
  useCreateViewMutation,
  useCreateTopicMutation,
  useUpdateTopicMutation,
  useUpdateTopicStatusMutation,
  useDeleteTopicMutation,
  useGetGradeUnitsQuery,
  useLazyGetSearchSuggestionsQuery,
} = topicApiSlice;
