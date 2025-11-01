import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  // Arama
  search: "",
  searchQuery: "", // Backward compatibility

  // Pagination
  page: 1,
  limit: 10,

  // Sıralama
  sortBy: "createdAt",
  sortOrder: "desc",
  sortDirection: "desc", // Backward compatibility

  // Content filters
  grade: null,
  difficulty: null,
  unit: null,
  topic: null,

  // Status filters
  isPublished: null,
  isActive: null,
};

const filtersSlice = createSlice({
  name: "filters",
  initialState,
  reducers: {
    setFilter: (state, action) => {
      const { key, value } = action.payload;
      state[key] = value;

      // Sayfa resetle (pagination hariç)
      if (key !== "page" && key !== "limit") {
        state.page = 1;
      }
    },

    setFilters: (state, action) => {
      Object.assign(state, action.payload);
    },

    clearFilters: () => {
      return { ...initialState };
    },

    setSearchQuery: (state, action) => {
      state.search = action.payload;
      state.searchQuery = action.payload; // Backward compatibility
      state.page = 1;
    },

    setSorting: (state, action) => {
      const { sortBy, sortOrder } = action.payload;
      state.sortBy = sortBy;
      state.sortOrder = sortOrder;
      state.sortDirection = sortOrder; // Backward compatibility
      state.page = 1;
    },

    setPage: (state, action) => {
      state.page = action.payload;
    },

    setPageSize: (state, action) => {
      state.limit = action.payload;
      state.page = 1;
    },

    // Quick filters
    setPublishedFilter: (state, action) => {
      state.isPublished = action.payload;
      state.page = 1;
    },

    setGradeFilter: (state, action) => {
      state.grade = action.payload;
      state.page = 1;
    },

    setDifficultyFilter: (state, action) => {
      state.difficulty = action.payload;
      state.page = 1;
    },
  },
});

export const {
  setFilter,
  setFilters,
  clearFilters,
  setSearchQuery,
  setSorting,
  setPage,
  setPageSize,
  setPublishedFilter,
  setGradeFilter,
  setDifficultyFilter,
} = filtersSlice.actions;

export default filtersSlice.reducer;
