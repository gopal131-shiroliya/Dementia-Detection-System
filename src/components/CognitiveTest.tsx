import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface CognitiveTestProps {
  testType: string;
  onComplete: () => void;
}

interface TestResponse {
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
}

export function CognitiveTest({ testType, onComplete }: CognitiveTestProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<TestResponse[]>([]);
  const [userAnswer, setUserAnswer] = useState("");
  const [startTime, setStartTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const submitTest = useMutation(api.tests.submitTestSession);

  // Generate test questions based on test type
  const generateQuestions = (type: string) => {
    switch (type) {
      case "memory":
        return [
          { question: "Remember these 5 words: Apple, Chair, Blue, Seven, Happy. Type them back:", answer: "apple chair blue seven happy" },
          { question: "What is 15 + 27?", answer: "42" },
          { question: "Spell 'WORLD' backwards:", answer: "dlrow" },
          { question: "What day comes after Wednesday?", answer: "thursday" },
          { question: "Name the months with 31 days (separate with commas):", answer: "january,march,may,july,august,october,december" }
        ];
      case "attention":
        return [
          { question: "Count backwards from 100 by 7s. Give the first 5 numbers:", answer: "100,93,86,79,72" },
          { question: "How many letters are in the word 'CONCENTRATION'?", answer: "13" },
          { question: "What is the 3rd letter in 'ELEPHANT'?", answer: "e" },
          { question: "Add these numbers: 8 + 15 + 23 + 4", answer: "50" },
          { question: "Which number is missing: 2, 4, 6, ?, 10", answer: "8" }
        ];
      case "speech":
        return [
          { question: "Describe what you see in a typical kitchen (minimum 20 words):", answer: "" },
          { question: "Name as many animals as you can in 60 seconds:", answer: "" },
          { question: "Complete this sentence: 'The weather today is...'", answer: "" },
          { question: "Tell me about your favorite hobby:", answer: "" },
          { question: "Describe the route from your home to the nearest store:", answer: "" }
        ];
      case "puzzle":
        return [
          { question: "If all roses are flowers and some flowers are red, can we say all roses are red? (yes/no)", answer: "no" },
          { question: "A bat and ball cost $1.10. The bat costs $1 more than the ball. How much does the ball cost?", answer: "0.05" },
          { question: "What comes next in this sequence: 1, 1, 2, 3, 5, 8, ?", answer: "13" },
          { question: "If you rearrange the letters 'CIFAIPC', you get the name of a:", answer: "ocean" },
          { question: "How many triangles can you make with 6 matchsticks?", answer: "4" }
        ];
      default:
        return [];
    }
  };

  const [questions] = useState(() => generateQuestions(testType));

  useEffect(() => {
    setQuestionStartTime(Date.now());
  }, [currentQuestion]);

  const handleSubmitAnswer = () => {
    if (!userAnswer.trim()) return;

    const timeSpent = Date.now() - questionStartTime;
    const currentQ = questions[currentQuestion];
    const isCorrect = testType === "speech" ? true : 
      userAnswer.toLowerCase().trim() === currentQ.answer.toLowerCase();

    const newResponse: TestResponse = {
      question: currentQ.question,
      userAnswer: userAnswer.trim(),
      correctAnswer: currentQ.answer,
      isCorrect,
      timeSpent,
    };

    setResponses([...responses, newResponse]);
    setUserAnswer("");

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      handleCompleteTest([...responses, newResponse]);
    }
  };

  const handleCompleteTest = async (allResponses: TestResponse[]) => {
    setIsSubmitting(true);
    
    const totalTime = Date.now() - startTime;
    const correctAnswers = allResponses.filter(r => r.isCorrect).length;
    const score = Math.round((correctAnswers / allResponses.length) * 100);

    try {
      await submitTest({
        testType,
        score,
        responseTime: totalTime,
        responses: allResponses,
      });
      
      toast.success("Test completed! AI analysis in progress...");
      onComplete();
    } catch (error) {
      toast.error("Failed to submit test");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitting) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 max-w-md mx-4 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Submitting Test...</h3>
          <p className="text-gray-600">AI analysis will be available shortly</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800 capitalize">{testType} Test</h2>
            <button
              onClick={onComplete}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Question {currentQuestion + 1} of {questions.length}</span>
              <span>{Math.round(((currentQuestion + 1) / questions.length) * 100)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              {questions[currentQuestion]?.question}
            </h3>
            
            {testType === "speech" ? (
              <textarea
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Type your response here..."
                className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                autoFocus
              />
            ) : (
              <input
                type="text"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Type your answer here..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
                onKeyPress={(e) => e.key === 'Enter' && handleSubmitAnswer()}
              />
            )}
          </div>

          <div className="flex justify-between">
            <button
              onClick={onComplete}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel Test
            </button>
            <button
              onClick={handleSubmitAnswer}
              disabled={!userAnswer.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {currentQuestion < questions.length - 1 ? "Next Question" : "Complete Test"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
