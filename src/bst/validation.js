/**
 * Strict input validators for all Student Record Management BST forms.
 */

export function validateUsn(rawValue, label = 'USN') {
  const trimmed = String(rawValue ?? '').trim();
  if (!trimmed) {
    return { valid: false, error: `${label} is required.` };
  }
  if (!/^\d+$/.test(trimmed)) {
    return {
      valid: false,
      error: `${label} must be a positive whole integer (no decimals, signs, or letters).`
    };
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value <= 0) {
    return { valid: false, error: `${label} must be a positive integer greater than 0.` };
  }
  return { valid: true, value };
}

export function validateStudentName(rawValue) {
  const trimmed = String(rawValue ?? '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Student Name is required.' };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: 'Student Name must be at least 2 characters.' };
  }
  if (trimmed.length > 80) {
    return { valid: false, error: 'Student Name must be 80 characters or fewer.' };
  }
  return { valid: true, value: trimmed };
}

export function validateCgpa(rawValue) {
  const trimmed = String(rawValue ?? '').trim();
  if (!trimmed) {
    return { valid: false, error: 'CGPA is required.' };
  }
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return { valid: false, error: 'CGPA must be a valid decimal number between 0 and 10.' };
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0 || value > 10) {
    return { valid: false, error: 'CGPA must be between 0.00 and 10.00.' };
  }
  return { valid: true, value: Number(value.toFixed(2)) };
}
