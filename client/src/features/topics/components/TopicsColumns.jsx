// src/components/topics/TopicsColumns.jsx

import { Button } from "@/components/ui/button";
import { ArrowUpDown, EyeIcon, PencilIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { formatDate } from "@/utils/formatDate";
import TopicStatusToggle from "./TopicStatusToggle";

export const columns = [
  {
    accessorKey: "title",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Başlık
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const topic = row.original;
      return (
        <Link
          to={`/dashboard/topics/${topic.id}`}
          className="font-medium hover:underline"
        >
          {topic.title}
        </Link>
      );
    },
  },
  {
    accessorKey: "grade",
    header: "Sınıf",
    cell: ({ row }) => {
      const grade = row.getValue("grade");
      return `${grade}. Sınıf`;
    },
  },
  {
    accessorKey: "unit",
    header: "Ünite",
  },
  {
    accessorKey: "difficulty",
    header: "Zorluk",
    cell: ({ row }) => {
      const difficulty = row.getValue("difficulty");
      const difficultyMap = {
        easy: "Kolay",
        medium: "Orta",
        hard: "Zor",
      };
      return (
        <Badge
          variant={
            difficulty === "easy"
              ? "success"
              : difficulty === "medium"
                ? "warning"
                : "destructive"
          }
        >
          {difficultyMap[difficulty] || difficulty}
        </Badge>
      );
    },
  },
  {
    accessorKey: "status", // Changed from 'isPublished' to 'status' to avoid duplicate keys
    header: "Durum",
    cell: ({ row }) => {
      const topic = row.original;
      return <TopicStatusToggle topic={topic} />;
    },
  },
  {
    accessorKey: "createdAt",
    header: "Oluşturulma",
    cell: ({ row }) => {
      return formatDate(row.getValue("createdAt"));
    },
  },
  {
    accessorKey: "viewCount",
    header: "Görüntülenme",
    cell: ({ row }) => {
      return row.original.stats?.viewCount || 0;
    },
  },
  {
    id: "actions", // Unique ID for actions column
    cell: ({ row }) => {
      const topic = row.original;
      console.log(topic);
      return (
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/dashboard/topics/${topic.id}`}>
              <EyeIcon className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to={`/dashboard/topics/${topic._id}/edit`}>
              <PencilIcon className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      );
    },
  },
];
