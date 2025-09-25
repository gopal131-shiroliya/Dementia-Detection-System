import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { TestCard } from "./TestCard";
import { RiskAssessment } from "./RiskAssessment";
import { TestHistory } from "./TestHistory";

export function Dashboard() {
  const userProfile = useQuery(api.users.getCurrentUserProfile);
  const testHistory = useQuery(api.users.getUserTestHistory);
  const latestRisk = useQuery(api.tests.getLatestRiskAssessment);

  if (!userProfile) return null;

  const availableTests = [
    {
      id: "memory",
      title: "Memory Test",
      description: "Test your ability to recall words, numbers, and sequences",
      icon: "🧠",
      duration: "5-10 min",
      color: "from-purple-500 to-pink-500"
    },
    {
      id: "attention",
      title: "Attention Test",
      description: "Measure focus and concentration through timed tasks",
      icon: "🎯",
      duration: "3-7 min",
      color: "from-blue-500 to-cyan-500"
    },
    {
      id: "speech",
      title: "Speech Analysis",
      description: "Analyze speech patterns and verbal fluency",
      icon: "🗣️",
      duration: "5-8 min",
      color: "from-green-500 to-emerald-500"
    },
    {
      id: "puzzle",
      title: "Cognitive Puzzles",
      description: "Problem-solving and reasoning challenges",
      icon: "🧩",
      duration: "8-12 min",
      color: "from-orange-500 to-red-500"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          Welcome back, {userProfile.user.name || "User"}!
        </h1>
        <p className="text-gray-600">
          Regular cognitive screening helps track your brain health over time
        </p>
      </div>

      {/* Risk Assessment */}
      {latestRisk && <RiskAssessment assessment={latestRisk} />}

      {/* Available Tests */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Cognitive Screening Tests</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {availableTests.map((test) => (
            <TestCard key={test.id} test={test} />
          ))}
        </div>
      </div>

      {/* Test History */}
      {testHistory && testHistory.length > 0 && (
        <TestHistory history={testHistory} />
      )}

      {/* Information Section */}
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4">About Cognitive Screening</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Why Regular Testing?</h4>
            <ul className="text-gray-600 space-y-1 text-sm">
              <li>• Early detection improves treatment outcomes</li>
              <li>• Track cognitive changes over time</li>
              <li>• Identify areas that need attention</li>
              <li>• Peace of mind through regular monitoring</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">How It Works</h4>
            <ul className="text-gray-600 space-y-1 text-sm">
              <li>• AI analyzes your test performance</li>
              <li>• Compares results to age-matched norms</li>
              <li>• Flags significant changes or concerns</li>
              <li>• Provides recommendations for follow-up</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
