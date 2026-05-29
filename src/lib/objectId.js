import mongoose from "mongoose";

export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export function assertValidObjectId(id, label = "id") {
  if (!isValidObjectId(id)) {
    throw new Error(`Invalid ${label}`);
  }
}

export function isCastError(error) {
  return error?.name === "CastError";
}
