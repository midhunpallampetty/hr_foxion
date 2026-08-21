export function validateSalaryCreditPayload(body: any) {
  const { employeeDbId, amount, transactionReference } = body || {};

  if (!employeeDbId || typeof employeeDbId !== "string") {
    return { valid: false, error: "Employee database ID is required." };
  }
  if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
    return { valid: false, error: "Valid credit amount is required." };
  }
  if (!transactionReference || typeof transactionReference !== "string" || !transactionReference.trim()) {
    return { valid: false, error: "Transaction Reference / UTR ID is required." };
  }

  return { valid: true };
}
