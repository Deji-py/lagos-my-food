import { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

/**
 * Server validation error response format
 */
export interface ServerValidationError {
  status?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  detail?: string;
  non_field_errors?: string[];
}

/**
 * Format field name for display (e.g., "phone_number" -> "Phone Number", "otp_code" -> "OTP Code")
 * @param field - The field name
 * @returns string - The formatted field name
 */
function formatFieldName(field: string): string {
  // Special cases for common abbreviations
  const specialCases: Record<string, string> = {
    otp: "OTP",
    otp_code: "OTP",
    email: "Email",
    url: "URL",
    api: "API",
  };

  // Check if the entire field name is a special case
  if (specialCases[field.toLowerCase()]) {
    return specialCases[field.toLowerCase()];
  }

  // Otherwise, format normally
  return field
    .split("_")
    .map((word) => {
      const lowerWord = word.toLowerCase();
      return (
        specialCases[lowerWord] || word.charAt(0).toUpperCase() + word.slice(1)
      );
    })
    .join(" ");
}

/**
 * Handle server validation errors and set them on the form fields
 * Also displays all errors as toast notifications
 * @param error - The error object from the API
 * @param setError - React Hook Form's setError function
 * @returns boolean - true if errors were handled, false otherwise
 */
export function handleServerValidationErrors<T extends FieldValues>(
  error: any,
  setError: UseFormSetError<T>,
): boolean {
  const errorData: ServerValidationError | undefined = error?.response?.data;

  if (!errorData) {
    return false;
  }

  let hasFieldErrors = false;

  // Handle field-specific validation errors
  if (errorData.errors && typeof errorData.errors === "object") {
    Object.entries(errorData.errors).forEach(([field, messages]) => {
      if (Array.isArray(messages) && messages.length > 0) {
        // Set error on form field
        setError(field as Path<T>, {
          type: "server",
          message: messages[0], // Show the first error message
        });

        // Show field error as toast with field name formatted
        toast.error(`${formatFieldName(field)}: ${messages[0]}`);
        hasFieldErrors = true;
      }
    });
  }

  // Handle non-field errors (general errors)
  if (errorData.non_field_errors && Array.isArray(errorData.non_field_errors)) {
    errorData.non_field_errors.forEach((message) => {
      toast.error(message);
    });
  }

  // Show general message only if no field errors were shown
  if (!hasFieldErrors && !errorData.non_field_errors && errorData.message) {
    toast.error(errorData.message);
  }

  // Show detail message if available and no other errors shown
  if (
    !hasFieldErrors &&
    !errorData.non_field_errors &&
    !errorData.message &&
    errorData.detail
  ) {
    toast.error(errorData.detail);
  }

  return hasFieldErrors;
}

/**
 * Get a user-friendly error message from the server error
 * @param error - The error object from the API
 * @param defaultMessage - Default message if no error message is found
 * @returns string - The error message
 */
export function getErrorMessage(
  error: any,
  defaultMessage: string = "An error occurred",
): string {
  const errorData: ServerValidationError | undefined = error?.response?.data;

  if (!errorData) {
    return defaultMessage;
  }

  // Check for various error message formats
  if (errorData.message) {
    return errorData.message;
  }

  if (errorData.detail) {
    return errorData.detail;
  }

  if (errorData.non_field_errors && Array.isArray(errorData.non_field_errors)) {
    return errorData.non_field_errors[0];
  }

  // If there are field errors, construct a generic message
  if (errorData.errors && typeof errorData.errors === "object") {
    const firstError = Object.values(errorData.errors)[0];
    if (Array.isArray(firstError) && firstError.length > 0) {
      return firstError[0];
    }
  }

  return defaultMessage;
}

/**
 * Display all server errors as toast notifications
 * @param error - The error object from the API
 * @param defaultMessage - Default message if no error message is found
 */
export function displayServerErrors(
  error: any,
  defaultMessage: string = "An error occurred",
): void {
  const errorData: ServerValidationError | undefined = error?.response?.data;

  if (!errorData) {
    toast.error(defaultMessage);
    return;
  }

  let hasDisplayedError = false;

  // Display field-specific errors
  if (errorData.errors && typeof errorData.errors === "object") {
    Object.entries(errorData.errors).forEach(([field, messages]) => {
      if (Array.isArray(messages)) {
        messages.forEach((message) => {
          toast.error(`${formatFieldName(field)}: ${message}`);
          hasDisplayedError = true;
        });
      }
    });
  }

  // Display non-field errors
  if (errorData.non_field_errors && Array.isArray(errorData.non_field_errors)) {
    errorData.non_field_errors.forEach((message) => {
      toast.error(message);
      hasDisplayedError = true;
    });
  }

  // Display general message or detail
  if (!hasDisplayedError) {
    const message = errorData.message || errorData.detail || defaultMessage;
    toast.error(message);
  }
}
