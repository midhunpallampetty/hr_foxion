export function validateLoginPayload(body: any) {
  const { loginType, email, password, employeeId, numericPin } = body || {};

  if (!loginType || (loginType !== "EMPLOYER" && loginType !== "EMPLOYEE")) {
    return { valid: false, error: "Invalid or missing loginType. Must be EMPLOYER or EMPLOYEE." };
  }

  if (loginType === "EMPLOYER") {
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return { valid: false, error: "Valid email is required for employer login." };
    }
    if (!password || typeof password !== "string" || password.length < 4) {
      return { valid: false, error: "Password is required." };
    }
  } else {
    if (!employeeId || typeof employeeId !== "string" || !employeeId.trim()) {
      return { valid: false, error: "Employee ID is required." };
    }
    if (!numericPin || typeof numericPin !== "string" || numericPin.length !== 6) {
      return { valid: false, error: "6-digit numeric PIN is required for employee login." };
    }
  }

  return { valid: true };
}
