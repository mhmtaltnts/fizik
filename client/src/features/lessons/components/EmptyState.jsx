import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Plus, SearchX } from "lucide-react";

const EmptyState = ({ filters, onCreateNew }) => {
  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== "" && value !== null && value !== undefined,
  );

  return (
    <Card className="w-full">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        {hasActiveFilters ? (
          <>
            <SearchX className="mb-4 h-16 w-16 text-gray-400" />
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              Filtrelere uygun ders bulunamadı
            </h3>
            <p className="mb-6 max-w-md text-gray-500">
              Seçtiğiniz filtre kriterlerine uygun ders bulunmuyor. Filtreleri
              temizlemeyi veya değiştirmeyi deneyebilirsiniz.
            </p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Filtreleri Temizle
            </Button>
          </>
        ) : (
          <>
            <BookOpen className="mb-4 h-16 w-16 text-gray-400" />
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              Henüz hiç ders bulunmuyor
            </h3>
            <p className="mb-6 max-w-md text-gray-500">
              İlk dersinizi oluşturarak öğrenme yolculuğunuza başlayın.
              Dersleriniz burada listelenecek.
            </p>
            <Button onClick={onCreateNew} className="gap-2">
              <Plus className="h-4 w-4" />
              İlk Dersi Oluştur
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default EmptyState;
