import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MoreHorizontal,
  Eye,
  Edit,
  Globe,
  Trash2,
  AlertCircle,
  CheckCircle,
  Star,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const LessonsTableView = ({
  lessons,
  onViewLesson,
  onEditLesson,
  onTogglePublish,
  onDeleteLesson,
  getDifficultyBadge,
  formatDuration,
  formatCompletionRate,
}) => {
  return (
    <Table className="w-full min-w-[800px]">
      <TableHeader>
        <TableRow>
          <TableHead>Ders</TableHead>
          <TableHead>Konu</TableHead>
          <TableHead>Zorluk</TableHead>
          <TableHead>Süre</TableHead>
          <TableHead>İstatistikler</TableHead>
          <TableHead>Durum</TableHead>
          <TableHead>Oluşturan</TableHead>
          <TableHead className="w-[100px]">İşlemler</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {lessons?.map((lesson) => (
          <TableRow key={lesson._id}>
            <TableCell>
              <div>
                <div className="font-medium">{lesson.title}</div>
                <div className="mt-1 text-sm text-gray-500">
                  {lesson.description.length > 60
                    ? lesson.description.substring(0, 60) + "..."
                    : lesson.description}
                </div>
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="secondary">{lesson.topic?.title}</Badge>
            </TableCell>
            <TableCell>{getDifficultyBadge(lesson.difficulty)}</TableCell>
            <TableCell>{formatDuration(lesson.estimatedDuration)}</TableCell>
            <TableCell>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm">
                  <Eye className="h-3 w-3" />
                  {(lesson.stats?.viewCount || 0).toLocaleString()}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-3 w-3" />
                  {formatCompletionRate(
                    lesson.stats?.completionCount || 0,
                    lesson.stats?.viewCount || 0,
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Star className="h-3 w-3" />
                  {(lesson.stats?.averageRating || 0).toFixed(1)}
                </div>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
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
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {lesson.createdBy?.profile?.firstName?.[0]}
                    {lesson.createdBy?.profile?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">
                  {lesson.createdBy?.profile?.firstName}{" "}
                  {lesson.createdBy?.profile?.lastName}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>İşlemler</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onViewLesson(lesson)}>
                    <Eye className="mr-2 h-4 w-4" />
                    Görüntüle
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onEditLesson(lesson)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Düzenle
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      onTogglePublish(lesson._id, lesson.isPublished)
                    }
                  >
                    <Globe className="mr-2 h-4 w-4" />
                    {lesson.isPublished ? "Yayından Kaldır" : "Yayınla"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem
                        className="text-red-600"
                        onSelect={(e) => e.preventDefault()}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Sil
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Dersi silmek istediğinize emin misiniz?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          Bu işlem geri alınamaz. Ders kalıcı olarak
                          silinecektir.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>İptal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => onDeleteLesson(lesson._id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Sil
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default LessonsTableView;
