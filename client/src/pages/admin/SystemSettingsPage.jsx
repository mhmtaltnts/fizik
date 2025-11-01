import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const SystemSettingsPage = () => {
  const [settings, setSettings] = useState({
    // Genel Ayarlar
    siteName: "Fizik Eğitim Platformu",
    siteDescription: "Lise fizik eğitimi için kapsamlı platform",
    contactEmail: "info@fizikegitiim.com",
    maxFileSize: "10", // MB

    // Kullanıcı Ayarları
    allowRegistration: true,
    emailVerificationRequired: true,
    maxLoginAttempts: 5,
    passwordMinLength: 6,

    // İçerik Ayarları
    autoPublish: false,
    requireModeration: true,
    maxQuizQuestions: 50,
    maxLessonDuration: 120, // dakika

    // Bildirim Ayarları
    emailNotifications: true,
    systemNotifications: true,
    maintenanceMode: false,
  });

  const [loading, setLoading] = useState(false);

  const handleSettingChange = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async (category) => {
    setLoading(true);
    try {
      // API call simülasyonu
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success(`${category} ayarları başarıyla kaydedildi`);
    } catch (error) {
      toast.error("Ayarlar kaydedilemedi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Sistem Ayarları</h1>
        <p className="text-slate-600">Platform genelindeki ayarları yönetin</p>
      </div>

      {/* Maintenance Mode Warning */}
      {settings.maintenanceMode && (
        <div className="flex items-center gap-2 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <AlertCircle className="h-5 w-5 text-yellow-600" />
          <span className="text-yellow-800">
            Bakım modu aktif - Platform kullanıcılara kapalı
          </span>
        </div>
      )}

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="general">Genel</TabsTrigger>
          <TabsTrigger value="users">Kullanıcılar</TabsTrigger>
          <TabsTrigger value="content">İçerik</TabsTrigger>
          <TabsTrigger value="notifications">Bildirimler</TabsTrigger>
        </TabsList>

        {/* Genel Ayarlar */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>Genel Ayarlar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Site Adı
                  </label>
                  <Input
                    value={settings.siteName}
                    onChange={(e) =>
                      handleSettingChange("siteName", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    İletişim E-postası
                  </label>
                  <Input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) =>
                      handleSettingChange("contactEmail", e.target.value)
                    }
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Site Açıklaması
                </label>
                <Input
                  value={settings.siteDescription}
                  onChange={(e) =>
                    handleSettingChange("siteDescription", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Maksimum Dosya Boyutu (MB)
                </label>
                <Input
                  type="number"
                  value={settings.maxFileSize}
                  onChange={(e) =>
                    handleSettingChange("maxFileSize", e.target.value)
                  }
                  className="w-32"
                />
              </div>

              <div className="flex items-center justify-between pt-4">
                <div>
                  <label className="font-medium">Bakım Modu</label>
                  <p className="text-sm text-slate-600">
                    Site geçici olarak kapatılır
                  </p>
                </div>
                <Switch
                  checked={settings.maintenanceMode}
                  onCheckedChange={(checked) =>
                    handleSettingChange("maintenanceMode", checked)
                  }
                />
              </div>

              <Button
                onClick={() => handleSave("Genel")}
                disabled={loading}
                className="w-full md:w-auto"
              >
                <Save className="mr-2 h-4 w-4" />
                {loading ? "Kaydediliyor..." : "Kaydet"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Kullanıcı Ayarları */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Kullanıcı Ayarları</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="font-medium">Kayıt Olma İzni</label>
                    <p className="text-sm text-slate-600">
                      Yeni kullanıcılar kayıt olabilir
                    </p>
                  </div>
                  <Switch
                    checked={settings.allowRegistration}
                    onCheckedChange={(checked) =>
                      handleSettingChange("allowRegistration", checked)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="font-medium">
                      E-posta Doğrulama Zorunlu
                    </label>
                    <p className="text-sm text-slate-600">
                      Kayıt sonrası e-posta doğrulama gerekli
                    </p>
                  </div>
                  <Switch
                    checked={settings.emailVerificationRequired}
                    onCheckedChange={(checked) =>
                      handleSettingChange("emailVerificationRequired", checked)
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Max Giriş Denemesi
                    </label>
                    <Input
                      type="number"
                      value={settings.maxLoginAttempts}
                      onChange={(e) =>
                        handleSettingChange(
                          "maxLoginAttempts",
                          parseInt(e.target.value),
                        )
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Min Şifre Uzunluğu
                    </label>
                    <Input
                      type="number"
                      value={settings.passwordMinLength}
                      onChange={(e) =>
                        handleSettingChange(
                          "passwordMinLength",
                          parseInt(e.target.value),
                        )
                      }
                    />
                  </div>
                </div>
              </div>

              <Button
                onClick={() => handleSave("Kullanıcı")}
                disabled={loading}
                className="w-full md:w-auto"
              >
                <Save className="mr-2 h-4 w-4" />
                {loading ? "Kaydediliyor..." : "Kaydet"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* İçerik Ayarları */}
        <TabsContent value="content">
          <Card>
            <CardHeader>
              <CardTitle>İçerik Ayarları</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="font-medium">Otomatik Yayınlama</label>
                    <p className="text-sm text-slate-600">
                      Yeni içerikler otomatik yayınlanır
                    </p>
                  </div>
                  <Switch
                    checked={settings.autoPublish}
                    onCheckedChange={(checked) =>
                      handleSettingChange("autoPublish", checked)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="font-medium">Moderasyon Gerekli</label>
                    <p className="text-sm text-slate-600">
                      İçerikler yayınlanmadan önce onay gerektirir
                    </p>
                  </div>
                  <Switch
                    checked={settings.requireModeration}
                    onCheckedChange={(checked) =>
                      handleSettingChange("requireModeration", checked)
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Max Quiz Soru Sayısı
                    </label>
                    <Input
                      type="number"
                      value={settings.maxQuizQuestions}
                      onChange={(e) =>
                        handleSettingChange(
                          "maxQuizQuestions",
                          parseInt(e.target.value),
                        )
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Max Ders Süresi (dk)
                    </label>
                    <Input
                      type="number"
                      value={settings.maxLessonDuration}
                      onChange={(e) =>
                        handleSettingChange(
                          "maxLessonDuration",
                          parseInt(e.target.value),
                        )
                      }
                    />
                  </div>
                </div>
              </div>

              <Button
                onClick={() => handleSave("İçerik")}
                disabled={loading}
                className="w-full md:w-auto"
              >
                <Save className="mr-2 h-4 w-4" />
                {loading ? "Kaydediliyor..." : "Kaydet"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Bildirim Ayarları */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Bildirim Ayarları</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="font-medium">E-posta Bildirimleri</label>
                    <p className="text-sm text-slate-600">
                      Sistem e-posta bildirimleri gönderir
                    </p>
                  </div>
                  <Switch
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) =>
                      handleSettingChange("emailNotifications", checked)
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="font-medium">Sistem Bildirimleri</label>
                    <p className="text-sm text-slate-600">
                      Platform içi bildirimler aktif
                    </p>
                  </div>
                  <Switch
                    checked={settings.systemNotifications}
                    onCheckedChange={(checked) =>
                      handleSettingChange("systemNotifications", checked)
                    }
                  />
                </div>
              </div>

              <Button
                onClick={() => handleSave("Bildirim")}
                disabled={loading}
                className="w-full md:w-auto"
              >
                <Save className="mr-2 h-4 w-4" />
                {loading ? "Kaydediliyor..." : "Kaydet"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SystemSettingsPage;
