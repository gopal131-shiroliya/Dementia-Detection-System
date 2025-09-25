import { useState } from "react";
import { CognitiveTest } from "./CognitiveTest";

interface TestCardProps {
  test: {
    id: string;
    title: string;
    description: string;
    icon: string;
    duration: string;
    color: string;
  };
}

export function TestCard({ test }: TestCardProps) {
  const [isStarted, setIsStarted] = useState(false);

  if (isStarted) {
    return <CognitiveTest testType={test.id} onComplete={() => setIsStarted(false)} />;
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className={`h-32 bg-gradient-to-br ${test.color} flex items-center justify-center`}>
        <span className="text-4xl">{test.icon}</span>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-2">{test.title}</h3>
        <p className="text-gray-600 text-sm mb-4">{test.description}</p>
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {test.duration}
          </span>
        </div>
        <button
          onClick={() => setIsStarted(true)}
          className={`w-full bg-gradient-to-r ${test.color} text-white py-3 px-4 rounded-lg font-semibold hover:opacity-90 transition-opacity duration-200`}
        >
          Start Test
        </button>
      </div>
    </div>
  );
}
