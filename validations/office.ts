export function validateCreateOfficePayload(body: any) {
  const { name, address, latitude, longitude, radiusMeters } = body || {};

  if (!name || typeof name !== "string" || !name.trim()) {
    return { valid: false, error: "Office name is required." };
  }
  if (!address || typeof address !== "string" || !address.trim()) {
    return { valid: false, error: "Office address is required." };
  }
  if (latitude === undefined || isNaN(Number(latitude))) {
    return { valid: false, error: "Valid latitude coordinate is required." };
  }
  if (longitude === undefined || isNaN(Number(longitude))) {
    return { valid: false, error: "Valid longitude coordinate is required." };
  }

  const radius = radiusMeters ? Number(radiusMeters) : 20;
  if (radius <= 0) {
    return { valid: false, error: "Radius must be a positive number of meters." };
  }

  return { valid: true };
}
