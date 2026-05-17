/**
 * Utility functions for safe number operations
 * Prevents NaN, negative values, and calculation errors
 */

export class NumberUtils {
  /**
   * Safely converts a value to a number, defaulting to 0 if invalid
   * @param value - The value to convert
   * @param min - Minimum allowed value (default: 0)
   * @returns Safe numeric value
   */
  static safeNumber(value: any, min: number = 0): number {
    const num = Number(value);
    const safe = isNaN(num) ? 0 : num;
    return Math.max(safe, min);
  }

  /**
   * Rounds a number to specified decimal places
   * @param value - The value to round
   * @param decimals - Number of decimal places (default: 2)
   * @returns Rounded value
   */
  static round(value: any, decimals: number = 2): number {
    const safe = this.safeNumber(value);
    const factor = Math.pow(10, decimals);
    return Math.round(safe * factor) / factor;
  }

  /**
   * Safely sums an array of values
   * @param values - Array of values to sum
   * @param decimals - Decimal places for result
   * @returns Sum with safe number conversion
   */
  static sum(values: any[], decimals: number = 2): number {
    if (!Array.isArray(values)) return 0;
    const total = values.reduce((sum, val) => sum + this.safeNumber(val), 0);
    return this.round(total, decimals);
  }

  /**
   * Safely calculates percentage of a value
   * @param part - The part value
   * @param total - The total value
   * @param decimals - Decimal places for result
   * @returns Percentage (0 if total is 0 or invalid)
   */
  static percentage(part: any, total: any, decimals: number = 2): number {
    const safePart = this.safeNumber(part);
    const safeTotal = this.safeNumber(total);
    if (safeTotal === 0) return 0;
    return this.round((safePart / safeTotal) * 100, decimals);
  }

  /**
   * Safely formats currency
   * @param value - The value to format
   * @param currency - Currency symbol (default: ₨)
   * @param decimals - Decimal places
   * @returns Formatted currency string
   */
  static formatCurrency(value: any, currency: string = '₨', decimals: number = 2): string {
    const safe = this.round(value, decimals);
    return `${currency}${safe.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
  }

  /**
   * Validates a price range
   * @param value - The value to validate
   * @param min - Minimum allowed value
   * @param max - Maximum allowed value
   * @returns Error message if invalid, null if valid
   */
  static validatePrice(value: any, min: number = 0, max: number = Number.MAX_SAFE_INTEGER): string | null {
    const safe = this.safeNumber(value);
    if (safe < min) return `Value cannot be less than ${min}`;
    if (safe > max) return `Value cannot exceed ${max}`;
    return null;
  }
}
