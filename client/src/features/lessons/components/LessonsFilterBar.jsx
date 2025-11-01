import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

const LessonsFilterBar = ({
  filters,
  topicsData,
  viewMode,
  onSearchChange,
  onFilterChange,
  onViewModeChange,
}) => {
  return (
    <Card className="w-full">
      <CardContent className="w-full p-6">
        <div className="flex w-full flex-col flex-wrap gap-4 sm:flex-row">
          <div className="min-w-[250px] flex-1">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
              <Input
                placeholder="Ders ara..."
                value={filters.search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Select
            value={filters.topicId}
            onValueChange={(value) => onFilterChange("topicId", value)}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Konu Seçin" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Tüm Konular</SelectItem>
              {topicsData?.data?.map((topic) => (
                <SelectItem key={topic._id} value={topic._id}>
                  {topic.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.difficulty}
            onValueChange={(value) => onFilterChange("difficulty", value)}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Zorluk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Tüm Zorluklar</SelectItem>
              <SelectItem value="easy">Kolay</SelectItem>
              <SelectItem value="medium">Orta</SelectItem>
              <SelectItem value="hard">Zor</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.isPublished}
            onValueChange={(value) => onFilterChange("isPublished", value)}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Durum" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Tüm Durumlar</SelectItem>
              <SelectItem value="true">Yayında</SelectItem>
              <SelectItem value="false">Taslak</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant={viewMode === "table" ? "default" : "outline"}
            size="sm"
            onClick={() =>
              onViewModeChange(viewMode === "table" ? "cards" : "table")
            }
          >
            {viewMode === "table" ? "Kart Görünümü" : "Tablo Görünümü"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default LessonsFilterBar;
