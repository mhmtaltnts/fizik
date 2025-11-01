// components/quizzes/QuizFilters.tsx
import React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { QuizFiltersType } from "../types";

export interface QuizFiltersProps {
  filters: QuizFiltersType;
  onFiltersChange: (filters: QuizFiltersType) => void;
  availableTopics?: Array<{ _id: string; title: string }>;
  availableLessons?: Array<{ _id: string; title: string }>;
}

export function QuizFilters({
  filters,
  onFiltersChange,
  availableTopics = [],
  availableLessons = [],
}: QuizFiltersProps) {
  // Convert filter values to string for Select components
  const getStringValue = (value: any): string => {
    if (value === undefined || value === null) return "";
    return String(value);
  };

  const handleFilterChange = (key: keyof QuizFiltersType, value: any) => {
    // Convert empty strings to undefined, boolean strings to boolean
    let processedValue: any = value;

    if (value === "") {
      processedValue = undefined;
    } else if (value === "true") {
      processedValue = true;
    } else if (value === "false") {
      processedValue = false;
    }

    onFiltersChange({
      ...filters,
      [key]: processedValue,
    });
  };

  const handleRemoveFilter = (key: keyof QuizFiltersType) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    onFiltersChange(newFilters);
  };

  const clearAllFilters = () => {
    onFiltersChange({
      page: filters.page,
      limit: filters.limit,
    });
  };

  const hasActiveFilters = Object.keys(filters).some(
    (key) =>
      key !== "page" &&
      key !== "limit" &&
      filters[key as keyof QuizFiltersType] !== undefined &&
      filters[key as keyof QuizFiltersType] !== "",
  );

  return (
    <div className="space-y-4">
      {/* Active Filters Badges */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 pb-2">
          <span className="text-sm text-muted-foreground">
            Aktif filtreler:
          </span>

          {filters.search && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Arama: "{filters.search}"
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => handleRemoveFilter("search")}
              />
            </Badge>
          )}

          {filters.difficulty && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Zorluk:{" "}
              {filters.difficulty === "easy"
                ? "Kolay"
                : filters.difficulty === "medium"
                  ? "Orta"
                  : "Zor"}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => handleRemoveFilter("difficulty")}
              />
            </Badge>
          )}

          {filters.isPublished !== undefined && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Durum: {filters.isPublished ? "Yayında" : "Taslak"}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => handleRemoveFilter("isPublished")}
              />
            </Badge>
          )}

          {filters.topicId && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Konu:{" "}
              {availableTopics.find((t) => t._id === filters.topicId)?.title ||
                filters.topicId}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => handleRemoveFilter("topicId")}
              />
            </Badge>
          )}

          {filters.lessonId && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Ders:{" "}
              {availableLessons.find((l) => l._id === filters.lessonId)
                ?.title || filters.lessonId}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => handleRemoveFilter("lessonId")}
              />
            </Badge>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="h-6 px-2 text-xs"
          >
            Tümünü Temizle
          </Button>
        </div>
      )}

      {/* Filter Controls */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Difficulty Filter */}
        <div className="space-y-2">
          <Label htmlFor="difficulty">Zorluk Seviyesi</Label>
          <Select
            value={getStringValue(filters.difficulty)}
            onValueChange={(value) => handleFilterChange("difficulty", value)}
          >
            <SelectTrigger id="difficulty">
              <SelectValue placeholder="Tüm zorluklar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Tüm zorluklar</SelectItem>
              <SelectItem value="easy">Kolay</SelectItem>
              <SelectItem value="medium">Orta</SelectItem>
              <SelectItem value="hard">Zor</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status Filter */}
        <div className="space-y-2">
          <Label htmlFor="status">Yayın Durumu</Label>
          <Select
            value={
              filters.isPublished !== undefined
                ? filters.isPublished.toString()
                : ""
            }
            onValueChange={(value) => handleFilterChange("isPublished", value)}
          >
            <SelectTrigger id="status">
              <SelectValue placeholder="Tüm durumlar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Tüm durumlar</SelectItem>
              <SelectItem value="true">Yayında</SelectItem>
              <SelectItem value="false">Taslak</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Topic Filter */}
        <div className="space-y-2">
          <Label htmlFor="topic">Konu</Label>
          <Select
            value={getStringValue(filters.topicId)}
            onValueChange={(value) => handleFilterChange("topicId", value)}
          >
            <SelectTrigger id="topic">
              <SelectValue placeholder="Tüm konular" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Tüm konular</SelectItem>
              {availableTopics.map((topic) => (
                <SelectItem key={topic._id} value={topic._id}>
                  {topic.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Lesson Filter */}
        <div className="space-y-2">
          <Label htmlFor="lesson">Ders</Label>
          <Select
            value={getStringValue(filters.lessonId)}
            onValueChange={(value) => handleFilterChange("lessonId", value)}
          >
            <SelectTrigger id="lesson">
              <SelectValue placeholder="Tüm dersler" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Tüm dersler</SelectItem>
              {availableLessons.map((lesson) => (
                <SelectItem key={lesson._id} value={lesson._id}>
                  {lesson.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Sort Controls */}
      <div className="grid grid-cols-1 gap-4 border-t pt-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="sortBy">Sırala</Label>
          <Select
            value={filters.sortBy || "createdAt"}
            onValueChange={(value) => handleFilterChange("sortBy", value)}
          >
            <SelectTrigger id="sortBy">
              <SelectValue placeholder="Sıralama ölçütü" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="title">Başlık</SelectItem>
              <SelectItem value="createdAt">Oluşturulma Tarihi</SelectItem>
              <SelectItem value="updatedAt">Güncelleme Tarihi</SelectItem>
              <SelectItem value="difficulty">Zorluk</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sortOrder">Sıralama Düzeni</Label>
          <Select
            value={filters.sortOrder || "desc"}
            onValueChange={(value) => handleFilterChange("sortOrder", value)}
          >
            <SelectTrigger id="sortOrder">
              <SelectValue placeholder="Sıralama düzeni" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">Artan (A-Z)</SelectItem>
              <SelectItem value="desc">Azalan (Z-A)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
