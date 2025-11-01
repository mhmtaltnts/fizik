// src/pages/admin/UserManagementPage.jsx
import { useEffect, useState } from "react";
import {
  useGetUsersQuery,
  useUpdateUserRoleMutation,
  useDeleteUserMutation,
} from "@/features/users/data/userApiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, RefreshCw, Edit, Trash2, Shield } from "lucide-react";
import { toast } from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import UserEditForm from "@/features/users/components/UserEditForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Modal } from "@/components/Modal";

const UserManagementPage = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Fetch users data
  const { data, isLoading, isError, error, refetch } = useGetUsersQuery({
    page,
    limit,
    search: searchTerm,
  });

  console.log(data);

  const [updateUserRole] = useUpdateUserRoleMutation();
  const [deleteUser] = useDeleteUserMutation();

  useEffect(() => {
    if (isError) {
      toast.error("Hata oluştu");
    }
  }, [isError, error, toast]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await updateUserRole({ id: userId, newRole }).unwrap();
      console.log("Rol güncellendi:", newRole);
      toast.success("Başarılı!");
    } catch (err) {
      console.error(err);
      toast.error("Hata!!!");
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await deleteUser(userId).unwrap();
      toast.success("Başarılı");
    } catch (err) {
      console.error(err);
      toast.error("Hata oluştu");
    }
  };

  const openEditDialog = (user) => {
    setIsOpen(true);
    setSelectedUser(user);
    setIsDialogOpen(true);
  };

  const roleBadgeColors = {
    admin: "bg-purple-100 text-purple-800",
    teacher: "bg-blue-100 text-blue-800",
    student: "bg-green-100 text-green-800",
    moderator: "bg-orange-100 text-orange-800",
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Kullanıcı Yönetimi
          </h1>
          <p className="text-muted-foreground">
            {data?.totalCount || 0} kayıtlı kullanıcı
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Yenile
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            type="search"
            placeholder="Kullanıcı ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
          <Button type="submit">
            <Search className="mr-2 h-4 w-4" />
            Ara
          </Button>
        </form>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-lg border">
        {isLoading ? (
          <div className="space-y-4 p-6">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kullanıcı</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.users?.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                          {user.profile?.firstName?.charAt(0)}
                          {user.profile?.lastName?.charAt(0)}
                        </div>
                        <div>
                          {user.profile?.firstName} {user.profile?.lastName}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge className={roleBadgeColors[user.role]}>
                        {user.role === "admin" && "Yönetici"}
                        {user.role === "teacher" && "Öğretmen"}
                        {user.role === "student" && "Öğrenci"}
                        {user.role === "moderator" && "Moderatör"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.isActive ? "default" : "secondary"}>
                        {user.isActive ? "Aktif" : "Pasif"}
                      </Badge>
                      {!user.isVerified && (
                        <Badge variant="outline" className="ml-2">
                          Doğrulanmamış
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => openEditDialog(user)}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Düzenle
                          </DropdownMenuItem>
                          {user.role !== "admin" && (
                            <DropdownMenuItem
                              onClick={() =>
                                handleUpdateRole(user._id, "admin")
                              }
                            >
                              <Shield className="mr-2 h-4 w-4" />
                              Admin Yap
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => handleDeleteUser(user._id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Sil
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            {data?.totalPages > 1 && (
              <div className="mt-6 border-t p-4">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                        disabled={page === 1}
                      />
                    </PaginationItem>
                    <PaginationItem>
                      <span className="px-4">
                        Sayfa {page} / {data.totalPages}
                      </span>
                    </PaginationItem>
                    <PaginationItem>
                      <PaginationNext
                        onClick={() =>
                          setPage((prev) => Math.min(prev + 1, data.totalPages))
                        }
                        disabled={page === data.totalPages}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}
      </div>

      {/* User Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <button onClick={() => setIsOpen(true)}>Kullanıcı Düzenle</button>
            <DialogTitle>Kullanıcı Düzenle</DialogTitle>
          </DialogHeader>
          <UserEditForm
            user={selectedUser}
            onSuccess={() => {
              setIsDialogOpen(false);
              refetch();
            }}
          />
        </DialogContent>
      </Dialog>
      {/* <div>
        <button onClick={() => setIsOpen(true)}>Bilgi</button>

        <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
          <Modal.Header title="Sistem Bilgileri" />

          <Modal.Body>
            <UserEditForm
              user={selectedUser}
              onSuccess={() => {
                setIsOpen(false);
                refetch();
              }}
            />
          </Modal.Body>

          <Modal.Footer>
            <button
              className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
              onClick={() => setIsOpen(false)}
            >
              Tamam
            </button>
          </Modal.Footer>
        </Modal>
      </div> */}
    </div>
  );
};

export default UserManagementPage;
