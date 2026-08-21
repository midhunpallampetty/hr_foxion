export function validateCreateEmployeePayload(body: any) {
  const { name, employeeId, officeId, monthlySalary } = body || {};

  if (!name || typeof name !== "string" || !name.trim()) {
    return { valid: false, error: "Employee name is required." };
  }
  if (!employeeId || typeof employeeId !== "string" || !employeeId.trim()) {
    return { valid: false, error: "Employee ID is required." };
  }
  if (!officeId || typeof officeId !== "string" || !officeId.trim()) {
    return { valid: false, error: "Assigned office ID is required." };
  }
  if (!monthlySalary || isNaN(Number(monthlySalary)) || Number(monthlySalary) <= 0) {
    return { valid: false, error: "Valid positive monthly salary is required." };
  }

  return { valid: true };
}
