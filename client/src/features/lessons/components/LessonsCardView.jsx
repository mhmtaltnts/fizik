import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MoreHorizontal,
  Eye,
  Edit,
  Globe,
  AlertCircle,
  Clock,
  Star,
  CheckCircle,
} from "lucide-react";

const LessonsCardView = ({
  lessons,
  onViewLesson,
  onEditLesson,
  getDifficultyBadge,
  formatDuration,
  formatCompletionRate,
}) => {
  return (
    <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {lessons?.map((lesson) => (
        <Card key={lesson._id} className="transition-shadow hover:shadow-lg">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="line-clamp-2 text-lg">
                  {lesson.title}
                </CardTitle>
                <Badge variant="secondary" className="mt-2">
                  {lesson.topic?.title}
                </Badge>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onViewLesson(lesson)}>
                    <Eye className="mr-2 h-4 w-4" />
                    Görüntüle
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onEditLesson(lesson)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Düzenle
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <CardDescription className="line-clamp-3">
              {lesson.description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                {getDifficultyBadge(lesson.difficulty)}
                {lesson.isPublished ? (
                  <Badge className="bg-green-100 text-green-800">
                    <Globe className="mr-1 h-3 w-3" />
                    Yayında
                  </Badge>
                ) : (
                  <Badge variant="secondary">
                    <AlertCircle className="mr-1 h-3 w-3" />
                    Taslak
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-500" />
                  {formatDuration(lesson.estimatedDuration)}
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-gray-500" />
                  {(lesson.stats?.averageRating || 0).toFixed(1)}
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-gray-500" />
                  {(lesson.stats?.viewCount || 0).toLocaleString()}
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-gray-500" />
                  {formatCompletionRate(
                    lesson.stats?.completionCount || 0,
                    lesson.stats?.viewCount || 0,
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 border-t pt-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {lesson.createdBy?.profile?.firstName?.[0]}
                    {lesson.createdBy?.profile?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-gray-600">
                  {lesson.createdBy?.profile?.firstName}{" "}
                  {lesson.createdBy?.profile?.lastName}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default LessonsCardView;
