import { apiSlice } from "./apiSlice";

export const teacherApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTeacherStats: builder.query({
      query: () => "/teacher/stats",
      providesTags: ["TeacherStats"],
    }),
  }),
});

export const { useGetTeacherStatsQuery } = teacherApiSlice;
