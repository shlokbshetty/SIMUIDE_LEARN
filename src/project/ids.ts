/** A new unique id for a part, wire or file. Ids carry no meaning. */
export function newId(): string {
  return crypto.randomUUID();
}
