import User from "@/models/User";
import Post from "@/models/Post";
import Comment from "@/models/Comment";
import Follow from "@/models/Follow";

const STALE_USER_INDEX_NAMES = [
  "username_1",
  "tenant_1",
  "tenant_rdid_1",
];

export async function syncAllIndexes() {
  const userCollection = User.collection;
  const userIndexes = await userCollection.indexes();
  const userIndexNames = new Set(userIndexes.map((idx) => idx.name));

  for (const name of STALE_USER_INDEX_NAMES) {
    if (userIndexNames.has(name)) {
      await userCollection.dropIndex(name);
    }
  }

  await Promise.all([
    User.syncIndexes(),
    Post.syncIndexes(),
    Comment.syncIndexes(),
    Follow.syncIndexes(),
  ]);
}

/** @deprecated Use syncAllIndexes */
export async function syncUserIndexes() {
  return syncAllIndexes();
}
