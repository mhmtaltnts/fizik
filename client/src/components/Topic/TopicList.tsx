import React from 'react';
import { useGetTopicsQuery } from '../../store/api/topicApi';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import LoadingSpinner from '../UI/LoadingSpinner';
import TopicCard from './TopicCard';

const TopicList: React.FC = () => {
  const filters = useSelector((state: RootState) => state.filters);
  
  const {
    data: topics,
    isLoading,
    isError,
    error
  } = useGetTopicsQuery({
    grade: filters.grade,
    difficulty: filters.difficulty,
    search: filters.searchQuery,
    sortBy: filters.sortBy,
    sortDirection: filters.sortDirection
  });

  if (isLoading) return <LoadingSpinner />;
  
  if (isError) {
    return (
      <div className="text-center text-red-600">
        Konular yüklenirken bir hata oluştu.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {topics?.data.map((topic: Topic) => (
        <TopicCard key={topic._id} topic={topic} />
      ))}
    </div>
  );
};

export default TopicList;