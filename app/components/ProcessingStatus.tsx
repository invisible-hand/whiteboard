"use client";

interface ProcessingStep {
  id: string;
  label: string;
  status: "pending" | "processing" | "completed" | "error";
}

interface ProcessingStatusProps {
  steps: ProcessingStep[];
  currentError?: string;
}

export default function ProcessingStatus({
  steps,
  currentError,
}: ProcessingStatusProps) {
  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="space-y-4">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center gap-4">
            {/* Status Icon */}
            <div className="flex-shrink-0">
              {step.status === "completed" && (
                <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              )}
              {step.status === "processing" && (
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {step.status === "pending" && (
                <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">
                    {index + 1}
                  </span>
                </div>
              )}
              {step.status === "error" && (
                <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
              )}
            </div>

            {/* Step Label */}
            <div className="flex-1">
              <p
                className={`font-medium ${
                  step.status === "processing"
                    ? "text-blue-600 dark:text-blue-400"
                    : step.status === "completed"
                    ? "text-green-600 dark:text-green-400"
                    : step.status === "error"
                    ? "text-red-600 dark:text-red-400"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {step.label}
              </p>
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div
                className={`absolute left-5 w-0.5 h-8 mt-14 ${
                  step.status === "completed"
                    ? "bg-green-500"
                    : "bg-gray-300 dark:bg-gray-700"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Error Message */}
      {currentError && (
        <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-800 dark:text-red-200 font-medium">
            Error: {currentError}
          </p>
        </div>
      )}
    </div>
  );
}

