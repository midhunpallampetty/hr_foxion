import { connectToDatabase } from "./mongodb";

export const db = {
  connect: connectToDatabase,
};
