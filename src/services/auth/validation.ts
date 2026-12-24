/**
 * Strict client-side input validation helpers for student authentication forms.
 * Note: Client-side validation improves UX only; backend Supabase constraints and RLS remain authoritative.
 */

export interface PasswordChecks {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed) && trimmed.length <= 254;
}

/**
 * Accepts Nigerian local (e.g. 08031234567) or E.164 international phone formats (e.g. +2348031234567).
 */
export function normalizePhoneNumber(raw: string): string {
  return raw.replace(/[\s\-()]/g, '');
}

export function isValidPhoneNumber(raw: string): boolean {
  const cleaned = normalizePhoneNumber(raw);
  return /^(\+?[1-9]\d{9,14}|0[7-9][0-1]\d{8})$/.test(cleaned);
}

export function evaluatePassword(password: string): PasswordChecks {
  return {
    minLength: password.length >= 10,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
  };
}

export function isStrongPassword(password: string): boolean {
  const checks = evaluatePassword(password);
  return checks.minLength && checks.hasUppercase && checks.hasLowercase && checks.hasNumber;
}

export interface StudentRegistrationFormValues {
  fullName: string;
  email: string;
  phoneNumber: string;
  university: string;
  department: string;
  studentIdNumber: string;
  password: string;
  confirmPassword: string;
  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;
  acceptedTerms: boolean;
  locationSharingConsent: boolean;
}

export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

export function validateStudentRegistration(
  values: StudentRegistrationFormValues
): ValidationErrors<StudentRegistrationFormValues> {
  const errors: ValidationErrors<StudentRegistrationFormValues> = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name.';
  }

  if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!isValidPhoneNumber(values.phoneNumber)) {
    errors.phoneNumber = 'Enter a valid phone number (e.g. +2348012345678 or 08012345678).';
  }

  if (values.university.trim().length < 2) {
    errors.university = 'Enter your university or tertiary institution.';
  }

  if (values.department.trim().length < 2) {
    errors.department = 'Enter your department or faculty.';
  }

  if (values.studentIdNumber.trim().length > 40) {
    errors.studentIdNumber = 'Student identification number must be 40 characters or fewer.';
  }

  if (!isStrongPassword(values.password)) {
    errors.password =
      'Use at least 10 characters with uppercase, lowercase, and a number.';
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (values.emergencyContactName.trim().length < 2) {
    errors.emergencyContactName = 'Enter an emergency contact full name.';
  }

  if (values.emergencyContactRelationship.trim().length < 2) {
    errors.emergencyContactRelationship = 'Specify your relationship to this contact.';
  }

  if (!isValidPhoneNumber(values.emergencyContactPhone)) {
    errors.emergencyContactPhone = 'Enter a valid phone number for your emergency contact.';
  } else if (
    isValidPhoneNumber(values.phoneNumber) &&
    normalizePhoneNumber(values.emergencyContactPhone) ===
      normalizePhoneNumber(values.phoneNumber)
  ) {
    errors.emergencyContactPhone =
      'Emergency contact phone number should be different from your own number.';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms =
      'You must review and accept the Privacy Policy and Terms of Use to register.';
  }

  return errors;
}
