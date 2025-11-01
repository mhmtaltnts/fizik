// src/components/topics/TopicStatusToggle.jsx
import { useUpdateTopicStatusMutation } from "@/store/api/topicApiSlice";
import toast from "react-hot-toast";
import { Switch } from "@/components/ui/switch";
import { useState, useEffect } from "react";

const TopicStatusToggle = ({ topic }) => {
  const [updateStatus, { isLoading }] = useUpdateTopicStatusMutation();
  const [isPublished, setIsPublished] = useState(topic.isPublished);

  useEffect(() => {
    setIsPublished(topic.isPublished);
  }, [topic.isPublished]);

  const handleStatusChange = async () => {
    try {
      await updateStatus({ id: topic.id, isPublished: !isPublished }).unwrap();
      setIsPublished(!isPublished);
      toast.success("Başarılı");
    } catch (error) {
      toast.error("Hata");
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <Switch
        id={`publish-status-${topic.id}`}
        checked={isPublished}
        onCheckedChange={handleStatusChange}
        disabled={isLoading}
      />
      <label htmlFor={`publish-status-${topic.id}`}>
        {isPublished ? (
          <span className="text-green-600">Yayında</span>
        ) : (
          <span className="text-gray-500">Taslak</span>
        )}
      </label>
    </div>
  );
};

export default TopicStatusToggle;
