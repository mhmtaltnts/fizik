import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

const LessonDetailDialog = ({
  lesson,
  open,
  onOpenChange,
  onTogglePublish,
  getDifficultyBadge,
  formatDuration,
  formatCompletionRate,
  formatDate,
}) => {
  if (!lesson) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{lesson.title}</DialogTitle>
          <DialogDescription>{lesson.description}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
            <TabsTrigger value="content">İçerik</TabsTrigger>
            <TabsTrigger value="stats">İstatistikler</TabsTrigger>
            <TabsTrigger value="settings">Ayarlar</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Konu</label>
                <Badge variant="secondary">{lesson.topic?.title}</Badge>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Zorluk</label>
                {getDifficultyBadge(lesson.difficulty)}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Tahmini Süre</label>
                <p>{formatDuration(lesson.estimatedDuration)}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">XP Ödülü</label>
                <p>{lesson.xpReward} XP</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="content" className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="mb-2 font-medium">Teori İçeriği</h4>
                <p className="rounded bg-gray-50 p-3 text-sm text-gray-600">
                  {lesson.content?.theory?.mainContent || "İçerik bulunamadı"}
                </p>
              </div>
              <div>
                <h4 className="mb-2 font-medium">
                  Örnekler ({lesson.content?.examples?.length || 0})
                </h4>
                <div className="space-y-2">
                  {lesson.content?.examples?.map((example, index) => (
                    <div key={index} className="rounded border p-3">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{example.title}</span>
                        {getDifficultyBadge(example.difficulty)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="mb-2 font-medium">
                  Formüller ({lesson.content?.formulas?.length || 0})
                </h4>
                <div className="space-y-2">
                  {lesson.content?.formulas?.map((formula, index) => (
                    <div key={index} className="rounded border p-3">
                      <div className="font-mono text-lg">
                        {formula.name}: {formula.formula}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="stats" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {(lesson.stats?.viewCount || 0).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      Toplam Görüntülenme
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {(lesson.stats?.completionCount || 0).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      Tamamlama Sayısı
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {(lesson.stats?.averageRating || 0).toFixed(1)}
                    </div>
                    <div className="text-sm text-gray-500">Ortalama Puan</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {formatCompletionRate(
                        lesson.stats?.completionCount || 0,
                        lesson.stats?.viewCount || 0,
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      Tamamlanma Oranı
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded border p-4">
                <div>
                  <h4 className="font-medium">Yayın Durumu</h4>
                  <p className="text-sm text-gray-500">
                    Dersi öğrencilere görünür kılın
                  </p>
                </div>
                <Switch
                  checked={lesson.isPublished}
                  onCheckedChange={() =>
                    onTogglePublish(lesson._id, lesson.isPublished)
                  }
                />
              </div>

              <div className="flex items-center justify-between rounded border p-4">
                <div>
                  <h4 className="font-medium">Aktif Durum</h4>
                  <p className="text-sm text-gray-500">
                    Dersin aktif olup olmadığını belirleyin
                  </p>
                </div>
                <Switch checked={lesson.isActive} />
              </div>

              <div className="rounded border p-4">
                <h4 className="mb-2 font-medium">Ders Bilgileri</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Oluşturulma Tarihi:</span>
                    <span>{formatDate(lesson.createdAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Oluşturan:</span>
                    <span>
                      {lesson.createdBy?.profile?.firstName}{" "}
                      {lesson.createdBy?.profile?.lastName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Slug:</span>
                    <span className="font-mono text-xs">{lesson.slug}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Sıra:</span>
                    <span>{lesson.order}</span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default LessonDetailDialog;
