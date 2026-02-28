# Error Handler Module

This module provides utilities for handling server validation errors in a consistent and user-friendly manner across your application.

## Features

✅ **Automatic field error mapping** - Server field errors are automatically set on form fields  
✅ **Toast notifications** - General and non-field errors are displayed as toast messages  
✅ **Flexible usage** - Multiple utility functions for different use cases  
✅ **Type-safe** - Full TypeScript support with React Hook Form integration

## Quick Start

### 1. In Forms (Recommended)

```typescript
import { handleServerValidationErrors } from "@/lib/error-handler";

function onSubmit(values: FormData) {
  mutate(values, {
    onError: (error) => {
      handleServerValidationErrors(error, form.setError);
    },
  });
}
```

### 2. For Simple Error Messages

```typescript
import { getErrorMessage } from "@/lib/error-handler";

onError: (error) => {
  const message = getErrorMessage(error, "Operation failed");
  toast.error(message);
};
```

## Server Response Format

Your backend should return errors in this format:

```json
{
  "message": "Validation failed.",
  "errors": {
    "phone_number": ["This field is required."],
    "email": ["Email is already in use."]
  },
  "non_field_errors": ["Service unavailable."],
  "detail": "Invalid request."
}
```

## Available Functions

### `handleServerValidationErrors<T>(error, setError)`

- **Purpose**: Handle form validation errors
- **Returns**: `boolean` - true if errors were handled
- **Behavior**:
  - Sets field-specific errors on the form
  - Displays non-field errors as toasts
  - Shows general message if no specific errors

### `getErrorMessage(error, defaultMessage)`

- **Purpose**: Extract a user-friendly error message
- **Returns**: `string` - The error message
- **Use**: When you just need the error text

### `displayServerErrors(error, defaultMessage)`

- **Purpose**: Display all errors as toast notifications
- **Returns**: `void`
- **Use**: When you want to show all errors as toasts

## Examples

See [error-handler.example.ts](./error-handler.example.ts) for complete examples.

## Implementation Status

✅ Signup form  
✅ Login form  
✅ Auth hooks

Ready to use in any other forms throughout the application!
