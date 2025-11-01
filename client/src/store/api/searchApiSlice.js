import { apiSlice } from "./apiSlice";
export const searchApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Genel arama
    search: builder.query({
      query: ({ q, type, ...params }) => {
        const queryString = new URLSearchParams({
          q,
          type,
          ...params,
        }).toString();
        return `/search?${queryString}`;
      },
    }),

    // Arama önerileri
    getSearchSuggestions: builder.query({
      query: (q) => `/search/suggestions?q=${q}`,
    }),
  }),
});

export const {
  useSearchQuery,
  useLazySearchQuery,
  useGetSearchSuggestionsQuery,
} = searchApi;
