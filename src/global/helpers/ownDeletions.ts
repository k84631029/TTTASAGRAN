const OWN_DELETION_TTL_MS = 60000;

const ownDeletionKeys = new Set<string>();

export function markOwnDeletions(chatId: string, ids: number[]) {
  const keys = ids.map((id) => buildKey(chatId, id));
  keys.forEach((key) => ownDeletionKeys.add(key));

  setTimeout(() => {
    keys.forEach((key) => ownDeletionKeys.delete(key));
  }, OWN_DELETION_TTL_MS);
}

export function getIsOwnDeletion(chatId: string, id: number) {
  return ownDeletionKeys.has(buildKey(chatId, id));
}

function buildKey(chatId: string, id: number) {
  return `${chatId}_${id}`;
}
