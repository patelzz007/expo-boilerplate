import { Questionnaire, type QuestionnaireAnswers, type QuestionnaireQuestion } from "@/ui/components/questionnaire";
import * as React from "react";
import { Text } from "react-native";

const QUESTIONS: readonly QuestionnaireQuestion[] = [
  {
    key: "feedback",
    title: "Anything we could do better?",
    writeIn: "Tell us",
    choices: [
      { value: "speed", label: "Speed" },
      { value: "docs", label: "Docs" },
    ],
  },
];

const NO_ANSWERS: QuestionnaireAnswers = {};

export function QuestionnaireDont2Example(): React.JSX.Element {
  const [answers, setAnswers] = React.useState<QuestionnaireAnswers>(NO_ANSWERS);
  const [done, setDone] = React.useState(false);
  const submit = React.useCallback((): void => {
    setDone(true);
  }, []);
  if (done) {
    return <Text className="font-sans text-body text-foreground">All set. Your workspace is ready.</Text>;
  }
  return <Questionnaire questions={QUESTIONS} answers={answers} onAnswersChange={setAnswers} onSubmit={submit} />;
}
