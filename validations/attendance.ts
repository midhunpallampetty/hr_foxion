export function validateAttendancePayload(body: any) {
  const { latitude, longitude, accuracy } = body || {};

  if (latitude === undefined || isNaN(Number(latitude))) {
    return { valid: false, error: "Latitude coordinate is required." };
  }
  if (longitude === undefined || isNaN(Number(longitude))) {
    return { valid: false, error: "Longitude coordinate is required." };
  }
  if (accuracy === undefined || isNaN(Number(accuracy))) {
    return { valid: false, error: "GPS accuracy reading is required." };
  }

  if (Number(accuracy) > 50) {
    return { valid: false, error: `GPS accuracy is too low (${Math.round(Number(accuracy))}m). Please enable high accuracy GPS mode.` };
  }

  return { valid: true };
}
