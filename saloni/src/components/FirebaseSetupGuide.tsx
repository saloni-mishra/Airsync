import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Info } from "lucide-react";
import { useState } from "react";

export function FirebaseSetupGuide() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  const steps = [
    {
      number: 1,
      title: "Create Firebase Project",
      description: "Go to Firebase Console and create a new project",
      status: "info",
    },
    {
      number: 2,
      title: "Enable Authentication",
      description: "Enable Email/Password authentication provider",
      status: "info",
    },
    {
      number: 3,
      title: "Create Firestore Database",
      description: "Create a Firestore database in test mode",
      status: "info",
    },
    {
      number: 4,
      title: "Get Credentials",
      description: "Copy your Firebase config from Project Settings > Web App",
      status: "info",
    },
    {
      number: 5,
      title: "Update src/lib/firebase.ts",
      description: "Replace the firebaseConfig with your credentials",
      status: "info",
    },
  ];

  return (
    <div className="fixed bottom-4 right-4 max-w-md z-50 animate-in slide-in-from-right">
      <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
        <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <AlertTitle className="text-blue-900 dark:text-blue-100">
          Firebase Setup Required
        </AlertTitle>
        <AlertDescription className="text-blue-800 dark:text-blue-200 mt-2">
          <p className="mb-3 text-sm">
            You're getting a Firebase configuration error. Follow these 5 quick
            steps:
          </p>
          <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
            {steps.map((step) => (
              <div key={step.number} className="flex gap-2 text-xs">
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {step.number}.
                </span>
                <div>
                  <p className="font-semibold">{step.title}</p>
                  <p className="text-blue-700 dark:text-blue-300">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <a
              href="#"
              className="text-xs underline text-blue-600 dark:text-blue-400 hover:text-blue-800"
            >
              View Guide
            </a>
            <button
              onClick={() => setIsVisible(false)}
              className="text-xs underline text-blue-600 dark:text-blue-400 hover:text-blue-800"
            >
              Dismiss
            </button>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  );
}
