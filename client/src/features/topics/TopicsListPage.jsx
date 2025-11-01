// src/pages/topics/TopicsListPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useGetTopicsQuery,
  useDeleteTopicMutation,
} from "@/store/api/topicApiSlice";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import DataTable from "@/features/topics/components/data-table/DataTable";
import { columns } from "./components/TopicsColumns";
import { PlusIcon, TrashIcon } from "@radix-ui/react-icons";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useGetStatsQuery } from "@/store/api/topicApiSlice";

const TopicsListPage = () => {
  const navigate = useNavigate();

  const [selectedRows, setSelectedRows] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    isPublished: undefined,
    grade: undefined,
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
    difficulty: undefined,
    unit: undefined,
    isActive: undefined,
  });

  const {
    data: topicsData,
    isLoading,
    isError,
    refetch,
  } = useGetTopicsQuery(filters);

  const { data: stats } = useGetStatsQuery();
  const [deleteTopic] = useDeleteTopicMutation();

  const topics = topicsData?.data?.topics || [];
  const pagination = topicsData?.pagination || {};

  const handleDelete = async (id) => {
    try {
      await deleteTopic(id).unwrap();
      toast({
        title: "Başarılı",
        description: "Konu başarıyla silindi.",
        variant: "default",
      });
      refetch();
    } catch (error) {
      toast.error("Hata");
    }
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(
        selectedRows.map((topic) => deleteTopic(topic.id).unwrap()),
      );
      toast.success("Başarılı");
      setSelectedRows([]);
      refetch();
    } catch (error) {
      toast.error("Hata");
    }
  };

  const handleStatusFilter = (value) => {
    if (value === "all") {
      const { isPublished, ...rest } = filters;
      setFilters(rest);
    } else {
      setFilters({ ...filters, isPublished: value === "published" });
    }
  };

  if (isError) {
    return <div>Error loading topics</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Konular</h1>
        <Button onClick={() => navigate("/dashboard/topics/create")}>
          <PlusIcon className="mr-2 h-4 w-4" />
          Yeni Konu
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Konu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.overview?.totalTopics || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Yayınlanan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.overview?.publishedTopics || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taslak</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.overview?.draftTopics || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Ort. Süre (dk)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.overview?.averageDuration || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
        <div className="flex-1">
          <Input
            placeholder="Konu ara..."
            value={filters.search || ""}
            onChange={(e) =>
              setFilters({ ...filters, search: e.target.value, page: 1 })
            }
          />
        </div>
        <Select onValueChange={handleStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Durum" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tümü</SelectItem>
            <SelectItem value="published">Yayınlanan</SelectItem>
            <SelectItem value="draft">Taslak</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filters.grade?.toString() || "Tümü"}
          onValueChange={(value) =>
            setFilters({
              ...filters,
              grade: value ? parseInt(value) : undefined,
              page: 1,
            })
          }
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Sınıf" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Tümü">Tüm Sınıflar</SelectItem>
            <SelectItem value="9">9. Sınıf</SelectItem>
            <SelectItem value="10">10. Sınıf</SelectItem>
            <SelectItem value="11">11. Sınıf</SelectItem>
            <SelectItem value="12">12. Sınıf</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {selectedRows.length > 0 && (
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{selectedRows.length} seçili</Badge>
          <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
            <TrashIcon className="mr-2 h-4 w-4" />
            Seçilenleri Sil
          </Button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={topics}
        loading={isLoading}
        pagination={{
          currentPage: pagination.currentPage || 1,
          totalPages: pagination.totalPages || 1,
          onPageChange: (page) => setFilters({ ...filters, page }),
        }}
        onRowSelectionChange={setSelectedRows}
      />
    </div>
  );
};

export default TopicsListPage;
