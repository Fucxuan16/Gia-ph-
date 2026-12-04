function lineage(byId, id) {
  const path = [];
  const seen = new Set();
  while (id !== null) {
    const person = byId.get(id);
    if (!person || seen.has(id)) return null;
    seen.add(id);
    path.push(id);
    id = person.parentId;
  }
  return path;
}

export function belongsToBranch(byId, id, rootId) {
  return lineage(byId, id)?.includes(rootId) ?? false;
}

export function findRelationship(byId, firstId, secondId) {
  if (firstId === secondId) return null;
  const firstPath = lineage(byId, firstId);
  const secondPath = lineage(byId, secondId);
  if (!firstPath || !secondPath) return null;

  const firstSteps = new Map(firstPath.map((id, index) => [id, index]));
  const secondDistance = secondPath.findIndex((id) => firstSteps.has(id));
  if (secondDistance < 0) return null;

  const ancestorId = secondPath[secondDistance];
  const firstDistance = firstSteps.get(ancestorId);
  return {
    ancestorId,
    firstPath: firstPath.slice(0, firstDistance + 1).reverse(),
    secondPath: secondPath.slice(0, secondDistance + 1).reverse()
  };
}
