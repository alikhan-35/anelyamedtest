export type RandomSource = () => number;

export function shuffleArray<T>(items: readonly T[], random: RandomSource = Math.random): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

export function takeShuffled<T>(
  items: readonly T[],
  count: number,
  random: RandomSource = Math.random
): T[] {
  return shuffleArray(items, random).slice(0, count);
}
