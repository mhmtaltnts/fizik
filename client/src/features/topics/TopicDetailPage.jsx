// src/pages/topics/TopicDetailPage.tsx
import { useParams, Link } from "react-router-dom";
import { useGetTopicQuery } from "@/store/api/topicApiSlice";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PencilIcon, ArrowLeftIcon } from "lucide-react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { formatDate } from "@/utils/formatDate";
import TopicStatsCard from "./TopicStatsCard";

const TopicDetailPage = () => {
  const { id } = useParams();

  const { data: topic, isLoading, isError } = useGetTopicQuery(id || "");

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (isError || !topic) {
    toast.error("Konu yüklenirken bir hata oluştu.");
    return <div>Error loading topic</div>;
  }

  const difficultyMap = {
    easy: "Kolay",
    medium: "Orta",
    hard: "Zor",
  };

  return (
    <div className="space-y-4">
      <Button variant="ghost" asChild>
        <Link to="/dashboard/topics">
          <ArrowLeftIcon className="mr-2 h-4 w-4" />
          Tüm Konular
        </Link>
      </Button>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{topic.title}</h1>
        <Button asChild>
          <Link to={`/dashboard/topics/${topic.id}/edit`}>
            <PencilIcon className="mr-2 h-4 w-4" />
            Düzenle
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Genel Bilgiler</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Açıklama</p>
              <p>{topic.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Sınıf</p>
                <p>{topic.grade}. Sınıf</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ünite</p>
                <p>{topic.unit}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Sıralama</p>
                <p>{topic.order}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Zorluk</p>
                <Badge
                  variant={
                    topic.difficulty === "easy"
                      ? "success"
                      : topic.difficulty === "medium"
                        ? "warning"
                        : "destructive"
                  }
                >
                  {difficultyMap[topic.difficulty]}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tahmini Süre</p>
                <p>{topic.estimatedDuration || "-"} dakika</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Durum</p>
                <Badge variant={topic.isPublished ? "default" : "secondary"}>
                  {topic.isPublished ? "Yayında" : "Taslak"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Detaylar</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <CardDescription className="mb-2">Ön Koşullar</CardDescription>
              {topic.prerequisites?.length > 0 ? (
                <ul className="space-y-1">
                  {topic.prerequisites.map((pre) => (
                    <li key={pre.id}>
                      <Link
                        to={`/dashboard/topics/${pre.id}`}
                        className="text-primary hover:underline"
                      >
                        {pre.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Ön koşul bulunmamaktadır
                </p>
              )}
            </div>

            <div>
              <CardDescription className="mb-2">İlgili Konular</CardDescription>
              {topic.relatedTopics?.length > 0 ? (
                <ul className="space-y-1">
                  {topic.relatedTopics.map((rel) => (
                    <li key={rel.id}>
                      <Link
                        to={`/dashboard/topics/${rel.id}`}
                        className="text-primary hover:underline"
                      >
                        {rel.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  İlgili konu bulunmamaktadır
                </p>
              )}
            </div>

            <div>
              <CardDescription className="mb-2">Etiketler</CardDescription>
              {topic.tags?.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {topic.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Etiket bulunmamaktadır
                </p>
              )}
            </div>

            <div>
              <CardDescription className="mb-2">
                Anahtar Kelimeler
              </CardDescription>
              {topic.keywords?.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {topic.keywords.map((keyword) => (
                    <Badge key={keyword} variant="outline">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Anahtar kelime bulunmamaktadır
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Oluşturma Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Oluşturan</p>
              <p>
                {topic.createdBy?.name} ({topic.createdBy?.email})
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Oluşturulma Tarihi
              </p>
              <p>{formatDate(topic.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Son Güncelleyen</p>
              <p>
                {topic.lastUpdatedBy?.name || "-"} (
                {topic.lastUpdatedBy?.email || "-"})
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Son Güncelleme</p>
              <p>{formatDate(topic.updatedAt)}</p>
            </div>
          </CardContent>
        </Card>

        <TopicStatsCard topicId={topic.id} />
      </div>
    </div>
  );
};

export default TopicDetailPage;
