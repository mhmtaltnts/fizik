// components/quiz/sections/GeneralInfoSection.jsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetTopicsQuery } from "@/store/api/topicApiSlice";
import { useGetLessonsQuery } from "@/features/lessons/lessonApiSlice";
const GeneralInfoSection = ({ formData, onInputChange }) => {
  const { data: topicsData } = useGetTopicsQuery({ page: 1, limit: 100 });
  const { data: lessonsData } = useGetLessonsQuery({ page: 1, limit: 100 });

  const topics = topicsData?.data?.topics || [];

  const lessons = lessonsData?.data || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Genel Bilgiler</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="title">Quiz Başlığı *</Label>
          <Input
            id="title"
            name="title"
            value={formData.title}
            onChange={(e) => onInputChange("title", e.target.value)}
            required
            placeholder="Örn: JavaScript Temelleri Quiz"
          />
        </div>

        <div>
          <Label htmlFor="description">Açıklama</Label>
          <Textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={(e) => onInputChange("description", e.target.value)}
            rows="3"
            placeholder="Quiz hakkında kısa bir açıklama yazın..."
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="topic">Konu</Label>
            <Select
              value={formData.topic}
              onValueChange={(value) => onInputChange("topic", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Konu seçin" />
              </SelectTrigger>
              <SelectContent>
                {topics.map((topic) => (
                  <SelectItem key={topic.id} value={topic.id}>
                    {topic.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="lesson">Ders</Label>
            <Select
              value={formData.lesson}
              onValueChange={(value) => onInputChange("lesson", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Ders seçin" />
              </SelectTrigger>
              <SelectContent>
                {lessons.map((lesson) => (
                  <SelectItem key={lesson.id} value={lesson.id}>
                    {lesson.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="difficulty">Zorluk Seviyesi</Label>
            <Select
              value={formData.difficulty}
              onValueChange={(value) => onInputChange("difficulty", value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Kolay</SelectItem>
                <SelectItem value="medium">Orta</SelectItem>
                <SelectItem value="hard">Zor</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="xpReward">XP Ödülü</Label>
            <Input
              id="xpReward"
              type="number"
              name="xpReward"
              value={formData.xpReward}
              onChange={(e) =>
                onInputChange("xpReward", Number(e.target.value))
              }
              min="0"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GeneralInfoSection;
