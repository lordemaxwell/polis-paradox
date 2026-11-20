/**
 * 几何物理计算引擎：计算直线对圆蛋糕的分割面积比
 */

export interface Point {
  x: number;
  y: number;
}

export function calculateCircleCut(
  center: Point,
  radius: number,
  p1: Point,
  p2: Point
): { leftPercent: number; rightPercent: number } {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const lineLength = Math.hypot(dx, dy);

  // 如果只是点了一下，默认按中线切
  if (lineLength < 10) {
    return { leftPercent: 50, rightPercent: 50 };
  }

  // 直线方程一般式: A*x + B*y + C = 0
  // (y1 - y2)x + (x2 - x1)y + (x1*y2 - x2*y1) = 0
  const A = p1.y - p2.y;
  const B = p2.x - p1.x;
  const C = p1.x * p2.y - p2.x * p1.y;

  // 圆心到直线的有向距离
  const dist = (A * center.x + B * center.y + C) / Math.hypot(A, B);

  // 如果完全没切到圆（距离大于等于半径）
  if (Math.abs(dist) >= radius) {
    return dist > 0 
      ? { leftPercent: 100, rightPercent: 0 } 
      : { leftPercent: 0, rightPercent: 100 };
  }

  // 弓形面积公式: S = R^2 * arccos(d/R) - d * sqrt(R^2 - d^2)
  const d = Math.abs(dist);
  const theta = 2 * Math.acos(d / radius);
  const segmentArea = 0.5 * radius * radius * (theta - Math.sin(theta));
  const totalArea = Math.PI * radius * radius;

  const smallerFraction = segmentArea / totalArea;
  const largerFraction = 1 - smallerFraction;

  // 依据有向距离判断哪一侧更大
  // 假定向量从上到下，左侧为正
  let leftFraction: number;
  if (dist >= 0) {
    leftFraction = largerFraction;
  } else {
    leftFraction = smallerFraction;
  }

  const leftPercent = Math.round(leftFraction * 100);
  const rightPercent = 100 - leftPercent;

  return { leftPercent, rightPercent };
}
