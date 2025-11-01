import { apiSlice } from "./apiSlice";

export const uploadApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFiles: builder.query({
      query: () => "api/files",
      providesTags: ["Files"],
    }),
    uploadFile: builder.mutation({
      query: ({ file, field, index }) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("field", field);
        formData.append("index", index.toString());
        return {
          url: "/lessons/upload",
          method: "POST",
          body: formData,
          // RTK Query doesn't support progress tracking directly,
          // so we'll handle progress in the component
        };
      },
      invalidatesTags: ["Files"], // Burada cache'i temizle
    }),
  }),
});

export const { useUploadFileMutation, useGetFilesQuery } = uploadApi;
