export function isColliding(x1, x2, distance = 50) {
  return Math.abs(x1 - x2) < distance;
}