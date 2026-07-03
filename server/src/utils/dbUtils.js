export const runInTransaction = async (mongoose, fn) => {
  const session = await mongoose.startSession();
  try {
    let result;
    // Options for transaction
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } catch (err) {
    const isReplicaSetErr =
      err.message.includes("Transaction numbers are only allowed") ||
      err.message.includes("replica set") ||
      err.code === 20;

    if (isReplicaSetErr) {
      // Fallback: run sessionless
      return await fn(undefined);
    }
    throw err;
  } finally {
    session.endSession();
  }
};
