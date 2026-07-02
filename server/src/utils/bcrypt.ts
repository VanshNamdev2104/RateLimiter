import bcrypt from "bcryptjs";

/**
 * Hashes a plaintext password using bcryptjs.
 * @param password The plaintext password to hash.
 * @param saltRounds The number of salt rounds to use (default: 10).
 * @returns A promise that resolves to the hashed password.
 */
export const hashPassword = async (password: string, saltRounds: number = 10): Promise<string> => {
  return bcrypt.hash(password, saltRounds);
};

/**
 * Compares a plaintext password with a hashed password.
 * @param password The plaintext password to verify.
 * @param hash The hashed password to compare against.
 * @returns A promise that resolves to a boolean indicating whether the password matches.
 */
export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};
