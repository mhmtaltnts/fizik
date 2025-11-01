// components/quiz/ActionButtons.jsx
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";

const ActionButtons = ({ isLoading, hasQuestions, onCancel }) => {
  return (
    <div className="flex justify-end gap-4 pb-8">
      <Button type="button" variant="outline" onClick={onCancel}>
        İptal
      </Button>
      <Button type="submit" disabled={isLoading || !hasQuestions}>
        <Save className="mr-2 h-4 w-4" />
        {isLoading ? "Kaydediliyor..." : "Quiz'i Kaydet"}
      </Button>
    </div>
  );
};

export default ActionButtons;
