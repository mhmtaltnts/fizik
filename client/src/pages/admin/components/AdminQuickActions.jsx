// src/features/admin/components/AdminQuickActions.jsx
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PlusCircle, UserPlus, Settings, FilePlus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const AdminQuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      title: "Yeni Konu Ekle",
      icon: <PlusCircle className="h-5 w-5" />,
      onClick: () => navigate("/topics/create"),
    },
    {
      title: "Yeni Kullanıcı Ekle",
      icon: <UserPlus className="h-5 w-5" />,
      onClick: () => navigate("/admin/users/new"),
    },
    {
      title: "Sistem Ayarları",
      icon: <Settings className="h-5 w-5" />,
      onClick: () => navigate("/admin/settings"),
    },
    {
      title: "Yeni Ders Ekle",
      icon: <FilePlus className="h-5 w-5" />,
      onClick: () => navigate("/lessons/create"),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hızlı Erişim</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {actions.map((action, index) => (
            <Button
              key={index}
              variant="outline"
              className="flex h-24 flex-col items-center justify-center gap-2"
              onClick={action.onClick}
            >
              {action.icon}
              <span>{action.title}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminQuickActions;
