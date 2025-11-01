// src/features/admin/components/SystemStatus.jsx
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Server, Database, Cpu } from "lucide-react";

const SystemStatus = () => {
  const systemMetrics = [
    {
      name: "API Sunucusu",
      status: "online",
      icon: <Server className="h-5 w-5" />,
    },
    {
      name: "Veritabanı",
      status: "online",
      icon: <Database className="h-5 w-5" />,
    },
    {
      name: "CPU Kullanımı",
      status: "23%",
      icon: <Cpu className="h-5 w-5" />,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sistem Durumu</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {systemMetrics.map((metric, index) => (
            <div key={index} className="flex items-center">
              <div className="mr-4 rounded-full bg-gray-100 p-2">
                {metric.icon}
              </div>
              <div className="flex-1">
                <p className="font-medium">{metric.name}</p>
                <p className="text-sm text-muted-foreground">
                  Durum: {metric.status}
                </p>
              </div>
              <div
                className={`h-2 w-2 rounded-full ${
                  metric.status === "online" ? "bg-green-500" : "bg-red-500"
                }`}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default SystemStatus;
