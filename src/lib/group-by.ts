/** Groups in the order of first appearance. Older phones and TVs do not have Map.groupBy yet. */
export function groupBy<Item>(items: Item[], getKey: (item: Item) => string) {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const key = getKey(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}
