// components/quiz/sections/QuestionsSection.jsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import QuestionList from "./QuestionList";
import QuestionForm from "./QuestionForm1";

const QuestionsSection = ({
  questions,
  currentQuestion,
  onCurrentQuestionChange,
  onAddQuestion,
  onRemoveQuestion,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sorular ({questions.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <QuestionList
          questions={questions}
          onRemoveQuestion={onRemoveQuestion}
        />

        <div className="border-t pt-6">
          <h3 className="mb-4 text-lg font-semibold">Yeni Soru Ekle</h3>
          <QuestionForm
            currentQuestion={currentQuestion}
            onCurrentQuestionChange={onCurrentQuestionChange}
            onAddQuestion={onAddQuestion}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default QuestionsSection;
