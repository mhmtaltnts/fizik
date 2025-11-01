import { createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { apiSlice } from "@/store/api/apiSlice";

const usersAdapter = createEntityAdapter({});

const initialState = usersAdapter.getInitialState();

export const usersApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: ({ page = 1, limit = 10, search = "" }) => ({
        url: "/users",
        params: { page, limit, search },
        validateStatus: (response, result) => {
          return response.status === 200 && !result.isError;
        },
      }),
      transformResponse: (responseData) => {
        return {
          users: responseData.data,
          totalCount: responseData.totalCount,
          totalPages: responseData.totalPages,
          currentPage: responseData.currentPage,
        };
      },
      providesTags: (result) => {
        if (result?.users?.length) {
          return [
            { type: "User", id: "LIST" },
            ...result.users.map(({ _id }) => ({ type: "User", id: _id })),
          ];
        }
        return [{ type: "User", id: "LIST" }];
      },
    }),
    addNewUser: builder.mutation({
      query: (initialUserData) => ({
        url: "/users",
        method: "POST",
        body: {
          ...initialUserData,
        },
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),
    updateUser: builder.mutation({
      query: ({ id, ...data }) => {
        console.log("🔵 API Slice - Update User:", { id, data });
        return {
          url: `/users/${id}`,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: ["User"],
    }),
    updateUserRole: builder.mutation({
      query: (initialUserData) => ({
        url: "/users",
        method: "PATCH",
        body: {
          ...initialUserData,
        },
      }),
      invalidatesTags: (result, error, arg) => [{ type: "User", id: arg.id }],
    }),
    deleteUser: builder.mutation({
      query: ({ id }) => ({
        url: `/users`,
        method: "DELETE",
        body: { id },
      }),
      invalidatesTags: (result, error, arg) => [{ type: "User", id: arg.id }],
    }),
    getProfile: builder.query({
      query: () => "/users/profile",
      providesTags: ["User"],
    }),

    // Profil güncelle
    updateProfile: builder.mutation({
      query: (profileData) => ({
        url: "/users/profile",
        method: "PUT",
        body: profileData,
      }),
      invalidatesTags: ["User"],
    }),

    // Kullanıcı ilerlemesi
    getProgress: builder.query({
      query: () => "/users/progress",
      providesTags: ["Progress"],
    }),

    // Başarılar
    getAchievements: builder.query({
      query: () => "/users/achievements",
      providesTags: ["Achievement"],
    }),

    // Günlük aktivite
    getDailyActivity: builder.query({
      query: (date) => `/users/daily-activity?date=${date}`,
      providesTags: ["Progress"],
    }),

    // Tercihleri güncelle
    updatePreferences: builder.mutation({
      query: (preferences) => ({
        url: "/users/preferences",
        method: "PUT",
        body: preferences,
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useAddNewUserMutation,
  useUpdateUserMutation,
  useUpdateUserRoleMutation,
  useDeleteUserMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetProgressQuery,
  useGetAchievementsQuery,
  useGetDailyActivityQuery,
  useUpdatePreferencesMutation,
} = usersApiSlice;

// returns the query result object
export const selectUsersResult = usersApiSlice.endpoints.getUsers.select();

// creates memoized selector
const selectUsersData = createSelector(
  selectUsersResult,
  (usersResult) => usersResult.data, // normalized state object with ids & entities
);

//getSelectors creates these selectors and we rename them with aliases using destructuring
export const {
  selectAll: selectAllUsers,
  selectById: selectUserById,
  selectIds: selectUserIds,
  // Pass in a selector that returns the users slice of state
} = usersAdapter.getSelectors(
  (state) => selectUsersData(state) ?? initialState,
);
