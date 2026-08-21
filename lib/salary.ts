/**
 * Configurable Salary Calculation Engine
 * Default period: 30 days
 * Formula: Earned Salary = (Monthly Salary / 30) * Eligible Attendance Days
 */

export interface SalaryCalculationResult {
  monthlySalary: number;
  dailySalary: number;
  eligibleDays: number;
  attendanceDays: number;
  earnedAmount: number;
  creditedAmount: number;
  remainingAmount: number;
  status: "PENDING" | "PARTIAL" | "PAID";
}

export function calculateEarnedSalary(
  monthlySalary: number,
  attendanceDays: number,
  eligibleDays: number = 30
): number {
  const safeMonthly = Math.max(0, monthlySalary);
  const safeEligible = Math.max(1, eligibleDays);
  const safeAttendance = Math.max(0, Math.min(attendanceDays, safeEligible));

  const dailySalary = safeMonthly / safeEligible;
  return Math.round(dailySalary * safeAttendance);
}

export function calculateSalaryMetrics(
  monthlySalary: number,
  attendanceDays: number,
  creditedAmount: number = 0,
  eligibleDays: number = 30
): SalaryCalculationResult {
  const safeMonthly = Math.max(0, monthlySalary);
  const safeEligible = Math.max(1, eligibleDays);
  const safeAttendance = Math.max(0, Math.min(attendanceDays, safeEligible));
  const safeCredited = Math.max(0, creditedAmount);

  const dailySalary = safeMonthly / safeEligible;
  const earnedAmount = Math.round(dailySalary * safeAttendance);
  const remainingAmount = Math.max(0, earnedAmount - safeCredited);

  let status: "PENDING" | "PARTIAL" | "PAID" = "PENDING";
  if (safeCredited >= earnedAmount && earnedAmount > 0) {
    status = "PAID";
  } else if (safeCredited > 0 && safeCredited < earnedAmount) {
    status = "PARTIAL";
  }

  return {
    monthlySalary: Math.round(safeMonthly),
    dailySalary: Math.round(dailySalary * 100) / 100,
    eligibleDays: safeEligible,
    attendanceDays: safeAttendance,
    earnedAmount,
    creditedAmount: safeCredited,
    remainingAmount,
    status,
  };
}

/**
 * Format currency amount to INR (₹)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
