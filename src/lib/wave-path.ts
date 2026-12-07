export const wavePath = (y: number, amp: number, h = 140) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < 1200; x += 100) d += ` q25 ${-amp} 50 0 t50 0`;
  return `${d} V${h} H0 Z`;
};
