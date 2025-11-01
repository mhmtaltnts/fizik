// src/features/admin/components/UserEditForm.jsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { userSchema } from "../schemas/user.schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import { useUpdateUserMutation } from "@/features/users/data/userApiSlice";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const UserEditForm = ({ user, onSuccess }) => {
  const [updateUser] = useUpdateUserMutation();

  const form = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: {
      firstName: user?.profile?.firstName || "",
      lastName: user?.profile?.lastName || "",
      role: user?.role || "student",
      grade: user?.profile?.grade || 9,
      isActive: user?.isActive ?? true,
    },
  });

  const onSubmit = async (values) => {
    console.log("🚀 FORM SUBMIT TETİKLENDİ");
    console.log("Form Values:", values);
    console.log("User ID:", user?._id);
    try {
      // Doğrudan values'ı gönder, nested data yapısı kullanma
      const updateData = {
        profile: {
          firstName: values.firstName,
          lastName: values.lastName,
          grade: values.grade,
        },
        role: values.role,
        isActive: values.isActive,
      };

      console.log("Gönderilen veri:", updateData);

      // Doğrudan updateData'yı gönder
      await updateUser({
        id: user._id,
        ...updateData,
      }).unwrap();

      toast.success("Başarılı!");
      onSuccess();
    } catch (err) {
      console.error("Update hatası:", err);
      toast.error("Hata oluştu");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ad</FormLabel>
                <FormControl>
                  <Input placeholder="Kullanıcı adı" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Soyad</FormLabel>
                <FormControl>
                  <Input placeholder="Kullanıcı soyadı" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rol</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Rol seçin" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="admin">Yönetici</SelectItem>
                    <SelectItem value="teacher">Öğretmen</SelectItem>
                    <SelectItem value="student">Öğrenci</SelectItem>
                    <SelectItem value="moderator">Moderatör</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {form.watch("role") === "student" && (
            <FormField
              control={form.control}
              name="grade"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sınıf</FormLabel>
                  <Select
                    onValueChange={(val) => field.onChange(Number(val))}
                    defaultValue={String(field.value)}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sınıf seçin" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {[9, 10, 11, 12].map((grade) => (
                        <SelectItem key={grade} value={String(grade)}>
                          {grade}. Sınıf
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex items-center space-y-0 space-x-2">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <FormLabel className="font-normal">Aktif Kullanıcı</FormLabel>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-4 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              console.log("İptal butonuna tıklandı");
              onSuccess();
            }}
          >
            İptal
          </Button>
          <Button type="submit">Değişiklikleri Kaydet</Button>
        </div>
      </form>
    </Form>
  );
};

export default UserEditForm;
