// src/features/topics/components/RecentTopicsTable.jsx
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const RecentTopicsTable = ({ topics }) => {
  if (topics.length === 0) {
    return (
      <div className="py-4 text-center text-muted-foreground">
        Henüz konu eklenmemiş
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Konu</TableHead>
          <TableHead>Sınıf</TableHead>
          <TableHead>Zorluk</TableHead>
          <TableHead className="text-right">Durum</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {topics.map((topic) => (
          <TableRow key={topic._id}>
            <TableCell>
              <Link
                to={`/topics/${topic._id}`}
                className="font-medium hover:underline"
              >
                {topic.title}
              </Link>
            </TableCell>
            <TableCell>{topic.grade}. Sınıf</TableCell>
            <TableCell>
              <Badge
                variant={
                  topic.difficulty === "easy"
                    ? "success"
                    : topic.difficulty === "medium"
                      ? "warning"
                      : "destructive"
                }
              >
                {topic.difficulty === "easy"
                  ? "Kolay"
                  : topic.difficulty === "medium"
                    ? "Orta"
                    : "Zor"}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <Badge variant={topic.isPublished ? "default" : "secondary"}>
                {topic.isPublished ? "Yayında" : "Taslak"}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default RecentTopicsTable;
