import mongoose from "mongoose";

function isTransactionUnsupported(error) {
  const message = error?.message || "";
  return (
    message.includes("replica set") ||
    message.includes("Transaction numbers") ||
    message.includes("transactions are not supported")
  );
}

export async function runWithOptionalTransaction(work) {
  const session = await mongoose.startSession();

  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (error) {
    if (!isTransactionUnsupported(error)) {
      throw error;
    }
    return work(null);
  } finally {
    await session.endSession();
  }
}
