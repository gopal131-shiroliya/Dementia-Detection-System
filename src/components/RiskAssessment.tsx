interface RiskAssessmentProps {
  assessment: {
    testType: string;
    score: number;
    riskScore?: number;
    aiAnalysis?: string;
    completedAt: number;
  };
}

export function RiskAssessment({ assessment }: RiskAssessmentProps) {
  const getRiskLevel = (score?: number) => {
    if (!score) return { level: "Pending", color: "gray", bgColor: "gray-100" };
    if (score < 30) return { level: "Low Risk", color: "green", bgColor: "green-100" };
    if (score < 70) return { level: "Medium Risk", color: "yellow", bgColor: "yellow-100" };
    return { level: "High Risk", color: "red", bgColor: "red-100" };
  };

  const risk = getRiskLevel(assessment.riskScore);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Latest Risk Assessment</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center">
          <div className={`inline-flex items-center px-4 py-2 rounded-full bg-${risk.bgColor} text-${risk.color}-800 font-semibold`}>
            {risk.level}
          </div>
          <p className="text-sm text-gray-600 mt-2">Overall Risk Level</p>
        </div>
        
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-800">{assessment.score}%</div>
          <p className="text-sm text-gray-600">Test Score</p>
        </div>
        
        <div className="text-center">
          <div className="text-lg font-semibold text-gray-800 capitalize">{assessment.testType}</div>
          <p className="text-sm text-gray-600">Last Test Type</p>
        </div>
      </div>

      {assessment.aiAnalysis && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">AI Analysis</h3>
          <p className="text-blue-700 text-sm whitespace-pre-line">{assessment.aiAnalysis}</p>
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500">
        Last updated: {new Date(assessment.completedAt).toLocaleDateString()}
      </div>
    </div>
  );
}
