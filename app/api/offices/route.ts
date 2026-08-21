import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createOffice, getOfficesByEmployer, updateOffice } from "@/services/officeService";
import { validateCreateOfficePayload } from "@/validations/office";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const offices = await getOfficesByEmployer(session.userId);
    return NextResponse.json({ offices });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validation = validateCreateOfficePayload(body);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const office = await createOffice({
      employerId: session.userId,
      name: body.name,
      address: body.address,
      latitude: body.latitude,
      longitude: body.longitude,
      radiusMeters: body.radiusMeters,
    });

    return NextResponse.json({ message: "Office created successfully", office }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { officeId, name, address, latitude, longitude, radiusMeters } = body;

    if (!officeId) {
      return NextResponse.json({ error: "Office ID is required" }, { status: 400 });
    }

    const updatedOffice = await updateOffice(officeId, session.userId, {
      name,
      address,
      latitude,
      longitude,
      radiusMeters,
    });

    return NextResponse.json({ message: "Office location updated successfully", office: updatedOffice });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
