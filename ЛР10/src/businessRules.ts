export type CollectionInput = { name: string; description?: string };

export function normalizeCollectionName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function validateCollectionInput(input: CollectionInput): CollectionInput {
  const name = normalizeCollectionName(input.name);
  if (name.length < 1 || name.length > 120) {
    throw new Error('collection name must contain 1..120 characters');
  }
  return { name, description: (input.description ?? '').trim() };
}

export function canAccessOwnedResource(actor: { userId: string; role: string }, ownerId: string): boolean {
  return actor.role === 'admin' || actor.userId === ownerId;
}
