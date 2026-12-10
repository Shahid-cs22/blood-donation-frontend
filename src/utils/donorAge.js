/**
 * Computes age in whole UTC years from a YYYY-MM-DD or Date-like string.
 */
export const calculateDonorAge = (dobString) => {
  if (!dobString) return null;
  const birthDate = new Date(dobString);
  if (Number.isNaN(birthDate.getTime())) return null;

  const now = new Date();
  let age = now.getUTCFullYear() - birthDate.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - birthDate.getUTCMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && now.getUTCDate() < birthDate.getUTCDate())
  ) {
    age -= 1;
  }
  return age;
};
