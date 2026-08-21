import { connectToDatabase } from "@/lib/mongodb";
import { Office } from "@/models/Office";
import { Employee } from "@/models/Employee";
import mongoose from "mongoose";

export async function createOffice(data: {
  employerId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters?: number;
}) {
  await connectToDatabase();

  const radius = data.radiusMeters ? Number(data.radiusMeters) : 20;

  const office = await Office.create({
    employerId: new mongoose.Types.ObjectId(data.employerId),
    name: data.name,
    address: data.address,
    latitude: Number(data.latitude),
    longitude: Number(data.longitude),
    radiusMeters: radius,
    location: {
      type: "Point",
      coordinates: [Number(data.longitude), Number(data.latitude)], // [lng, lat]
    },
  });

  return office;
}

export async function updateOffice(
  officeId: string,
  employerId: string,
  data: {
    name?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
    radiusMeters?: number;
  }
) {
  await connectToDatabase();

  const updateFields: any = {};
  if (data.name !== undefined) updateFields.name = data.name;
  if (data.address !== undefined) updateFields.address = data.address;
  if (data.radiusMeters !== undefined) updateFields.radiusMeters = Number(data.radiusMeters);

  if (data.latitude !== undefined && data.longitude !== undefined) {
    const lat = Number(data.latitude);
    const lng = Number(data.longitude);
    updateFields.latitude = lat;
    updateFields.longitude = lng;
    updateFields.location = {
      type: "Point",
      coordinates: [lng, lat],
    };
  }

  const office = await Office.findOneAndUpdate(
    {
      _id: new mongoose.Types.ObjectId(officeId),
      employerId: new mongoose.Types.ObjectId(employerId),
    },
    { $set: updateFields },
    { new: true }
  ).lean();

  if (!office) {
    throw new Error("Office not found or unauthorized to edit");
  }

  return office;
}

export async function getOfficesByEmployer(employerId: string) {
  await connectToDatabase();

  const offices = await Office.find({
    employerId: new mongoose.Types.ObjectId(employerId),
  }).sort({ createdAt: -1 }).lean();

  // Aggregate employee counts per office
  const officesWithCounts = await Promise.all(
    offices.map(async (off) => {
      const empCount = await Employee.countDocuments({ officeId: off._id });
      return {
        id: off._id.toString(),
        name: off.name,
        address: off.address,
        latitude: off.latitude,
        longitude: off.longitude,
        radiusMeters: off.radiusMeters,
        location: off.location,
        _count: { employees: empCount },
      };
    })
  );

  return officesWithCounts;
}
