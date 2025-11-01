// components/quiz/QuizHeader.jsx
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const QuizHeader = () => {
  const navigate = useNavigate();

  return (
    <div className="mb-8 flex items-center gap-4">
      <Button variant="outline" size="icon" onClick={() => navigate("/quiz")}>
        <ArrowLeft className="h-4 w-4" />
      </Button>
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Yeni Quiz Oluştur</h1>
        <p className="mt-1 text-gray-600">
          Quiz bilgilerini ve sorularını ekleyin
        </p>
      </div>
    </div>
  );
};

export default QuizHeader;
