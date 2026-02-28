"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, LogOut } from "lucide-react";

interface Step {
  number: number;
  title: string;
  completed: boolean;
}

interface OnboardingStepperProps {
  currentStep: number;
  steps: Step[];
  onBack?: () => void;
  onLogout?: () => void;
  isLoading?: boolean;
}

export function OnboardingStepper({
  currentStep,
  steps,
  onBack,
  onLogout,
  isLoading = false,
}: OnboardingStepperProps) {
  return (
    <div className="w-full bg-background border-b border-border p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with back button and logout */}
        <div className="flex items-center gap-4 mb-6">
          {currentStep > 1 && (
            <button
              onClick={onBack}
              disabled={isLoading}
              className="p-2 hover:bg-muted rounded-lg transition disabled:opacity-50"
              aria-label="Go back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <h1 className="text-2xl font-semibold text-foreground flex-1">
            Setup Your Account
          </h1>
          {onLogout && (
            <Button
              variant={"secondary"}
              onClick={onLogout}
              disabled={isLoading}
              className=" hover:bg-muted transition disabled:opacity-50 ml-auto"
              aria-label="Logout"
              title="Logout"
            >
              Logout
              <LogOut className="w-5 h-5" />
            </Button>
          )}
          <div className="text-sm text-muted-foreground">
            Step {currentStep} of {steps.length}
          </div>
        </div>

        {/* Progress indicator */}
        <div className="flex gap-2">
          {steps.map((step) => (
            <div
              key={step.number}
              className="flex-1 h-1 rounded-full bg-muted overflow-hidden"
            >
              <div
                className={`h-full transition-all duration-300 ${
                  step.completed || step.number < currentStep
                    ? "bg-primary"
                    : step.number === currentStep
                      ? "bg-primary/50"
                      : "bg-muted"
                }`}
                style={{
                  width:
                    step.completed || step.number < currentStep
                      ? "100%"
                      : step.number === currentStep
                        ? "50%"
                        : "0%",
                }}
              />
            </div>
          ))}
        </div>

        {/* Step labels */}
        <div className="flex gap-4 mt-4 text-xs">
          {steps.map((step) => (
            <div
              key={step.number}
              className={`flex items-center gap-2 ${
                step.number <= currentStep
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                  step.number < currentStep
                    ? "bg-primary text-primary-foreground"
                    : step.number === currentStep
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {step.number < currentStep ? "✓" : step.number}
              </div>
              <span className="hidden sm:inline">{step.title}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
