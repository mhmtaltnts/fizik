// src/pages/topics/EditTopicPage.tsx
import { useParams, useNavigate } from "react-router-dom";
import {
  useGetTopicQuery,
  useUpdateTopicMutation,
} from "@/store/api/topicApiSlice";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ArrowLeftIcon } from "@radix-ui/react-icons";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import TopicForm from "./components/TopicForm";

const EditTopicPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: topic, isLoading } = useGetTopicQuery(id || "");

  const [updateTopic, { isLoading: isUpdating }] = useUpdateTopicMutation();

  if (isLoading || !topic) {
    return <LoadingSpinner fullScreen />;
  }

  const handleSubmit = async (values) => {
    try {
      await updateTopic({ id: id || "", ...values }).unwrap();
      toast.success("Başarılı");
      navigate(`/dashboard/topics/${id}`);
    } catch (error) {
      console.error("Hata:", error);
      toast.error("Hata");
    }
  };

  return (
    <div className="space-y-4">
      <Button variant="ghost" onClick={() => navigate(-1)}>
        <ArrowLeftIcon className="mr-2 h-4 w-4" />
        Geri Dön
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Konu Düzenle</CardTitle>
        </CardHeader>
        <CardContent>
          <TopicForm
            onSubmit={handleSubmit}
            isLoading={false}
            initialValues={{
              title: "Örnek Konu",
              grade: "10",
              isPublished: true,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default EditTopicPage;
