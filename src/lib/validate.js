const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
export const MAX_PASSWORD_LENGTH = 128;

export function validateSignup({ fullName, email, password }) {
  if (!fullName?.trim()) {
    return "Full name is required";
  }
  if (!email?.trim()) {
    return "Email is required";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Please enter a valid email";
  }
  if (!password || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Password must be at most ${MAX_PASSWORD_LENGTH} characters`;
  }
  return null;
}

export function validateLogin({ email, password }) {
  if (!email?.trim()) {
    return "Email is required";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Please enter a valid email";
  }
  if (!password) {
    return "Password is required";
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Password must be at most ${MAX_PASSWORD_LENGTH} characters`;
  }
  return null;
}
