/** Character error rate: edits between the two texts per character of the reference. Only outer spaces are ignored. */
export function characterErrorRate(reference: string, heard: string): number {
  const expected = [...reference.trim()];
  const actual = [...heard.trim()];
  let previous = Array.from({ length: actual.length + 1 }, (_, index) => index);
  expected.forEach((character, row) => {
    const next = [row + 1];
    actual.forEach((other, column) => {
      next.push(Math.min(previous[column + 1] + 1, next[column] + 1, previous[column] + Number(character !== other)));
    });
    previous = next;
  });
  return previous[actual.length] / expected.length;
}
