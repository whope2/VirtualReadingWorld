export type Position = { x: number; y: number };
export type ReaderFootprint = { position: Position; labelLength: number };

export function chooseJoinPosition(preferred: Position, occupied: ReaderFootprint[], width: number, height: number, avatarSize: number, labelLength: number): Position {
  const maxX = Math.max(0, width - avatarSize);
  const maxY = Math.max(0, height - avatarSize);
  const clamp = (position: Position): Position => ({
    x: Math.max(0, Math.min(maxX, position.x)),
    y: Math.max(0, Math.min(maxY, position.y)),
  });
  const start = clamp(preferred);
  const clearance = avatarSize + 12;
  const footprint = (position: Position, length: number) => {
    const flipped = position.x > width - 220;
    const left = Math.min(Math.max(flipped ? position.x - 170 : position.x, 0), Math.max(0, width - 120));
    return { left, top: position.y, right: left + Math.min(220, width), bottom: position.y + Math.max(avatarSize, 12 + Math.ceil(Math.max(1, length) / 12) * 17) };
  };
  const existing = occupied.map((reader) => footprint(reader.position, reader.labelLength));
  const overlap = (position: Position) => {
    const candidate = footprint(position, labelLength);
    return existing.reduce((total, other) => total
      + Math.max(0, Math.min(candidate.right + 6, other.right) - Math.max(candidate.left - 6, other.left))
      * Math.max(0, Math.min(candidate.bottom + 6, other.bottom) - Math.max(candidate.top - 6, other.top)), 0);
  };
  const iconOverlap = (position: Position) => occupied.reduce((total, reader) => total
    + Math.max(0, avatarSize - Math.abs(position.x - reader.position.x))
    * Math.max(0, avatarSize - Math.abs(position.y - reader.position.y)), 0);
  if (overlap(start) === 0) return start;

  const candidates: Position[] = [start];
  for (let y = 0; y <= maxY; y += clearance) {
    for (let x = 0; x <= maxX; x += clearance) candidates.push({ x, y });
    candidates.push({ x: maxX, y });
  }
  for (let x = 0; x <= maxX; x += clearance) candidates.push({ x, y: maxY });
  candidates.push({ x: maxX, y: maxY });
  return candidates.reduce((best, candidate) => {
    const candidateIcons = iconOverlap(candidate);
    const bestIcons = iconOverlap(best);
    if (candidateIcons !== bestIcons) return candidateIcons < bestIcons ? candidate : best;
    const candidateOverlap = overlap(candidate);
    const bestOverlap = overlap(best);
    if (candidateOverlap !== bestOverlap) return candidateOverlap < bestOverlap ? candidate : best;
    return Math.hypot(candidate.x - start.x, candidate.y - start.y) < Math.hypot(best.x - start.x, best.y - start.y) ? candidate : best;
  });
}