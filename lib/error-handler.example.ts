/**
 * ERROR HANDLER USAGE EXAMPLES
 *
 * This file demonstrates how to use the error handling utilities
 * in your React Hook Form forms.
 */

import { useForm } from "react-hook-form";
import {
  handleServerValidationErrors,
  getErrorMessage,
  displayServerErrors,
} from "@/lib/error-handler";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

// ============================================================================
// EXAMPLE 1: Using handleServerValidationErrors in a form
// ============================================================================
// This is the recommended approach for forms with field validation

interface FormData {
  email: string;
  password: string;
  phone_number: string;
}

function ExampleForm() {
  const form = useForm<FormData>();

  const { mutate: submitForm } = useMutation({
    mutationFn: async (data: FormData) => {
      // Your API call here
      return await fetch("/api/submit", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onError: (error) => {
      // This will automatically set field errors on the form
      // and display toast messages for non-field errors
      handleServerValidationErrors(error, form.setError);
    },
  });

  const onSubmit = (values: FormData) => {
    submitForm(values);
  };

  // In your JSX:
  // <form onSubmit={form.handleSubmit(onSubmit)}>
  //   {/* Your form fields here */}
  // </form>

  return null; // Component implementation
}

// ============================================================================
// EXAMPLE 2: Using getErrorMessage for simple error display
// ============================================================================
// Use this when you just need to extract a user-friendly error message

function ExampleWithSimpleErrorMessage() {
  const { mutate: deleteItem } = useMutation({
    mutationFn: async (id: string) => {
      return await fetch(`/api/items/${id}`, { method: "DELETE" });
    },
    onError: (error) => {
      // Get a clean error message and display it
      const message = getErrorMessage(error, "Failed to delete item");
      toast.error(message);
    },
  });

  return null; // Component implementation
}

// ============================================================================
// EXAMPLE 3: Using displayServerErrors for complete error display
// ============================================================================
// Use this when you want to display ALL errors as toast notifications

function ExampleWithAllErrors() {
  const { mutate: bulkUpdate } = useMutation({
    mutationFn: async (data: any) => {
      return await fetch("/api/bulk-update", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onError: (error) => {
      // This will display all errors (field-specific and general) as toasts
      displayServerErrors(error, "Update failed");
    },
  });

  return null; // Component implementation
}

// ============================================================================
// EXAMPLE 4: Server Error Response Format
// ============================================================================
// Your server should return errors in this format:

const serverErrorExample = {
  // General validation message
  message: "Validation failed.",

  // Field-specific errors (each field can have multiple error messages)
  errors: {
    phone_number: ["This field is required."],
    email: ["Email is already in use."],
    password: ["Password must be at least 8 characters."],
  },

  // Non-field errors (general errors not tied to specific fields)
  non_field_errors: [
    "Account has been suspended.",
    "Service is temporarily unavailable.",
  ],

  // Alternative detail message (used if no other errors)
  detail: "Invalid credentials provided.",
};

// The error handler will automatically:
// 1. Set field-specific errors on the form fields
// 2. Display non-field errors as toast notifications
// 3. Fall back to general message or detail if no specific errors exist
