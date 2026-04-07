export interface SearchStep {
  array: number[];
  currentIndex: number;
  checkedIndices: number[];
  foundIndex: number | null;
  eliminatedIndices: number[];
  message: string;
  isComplete: boolean;
}

type SearchCallback = (step: SearchStep) => Promise<void>;

export async function linearSearch(
  arr: number[],
  target: number,
  onStep: SearchCallback
) {
  const array = [...arr];
  const checkedIndices: number[] = [];

  for (let i = 0; i < array.length; i++) {
    checkedIndices.push(i);

    await onStep({
      array: [...array],
      currentIndex: i,
      checkedIndices: [...checkedIndices],
      foundIndex: null,
      eliminatedIndices: [],
      message: `Checking index ${i}: value is ${array[i]}`,
      isComplete: false,
    });

    if (array[i] === target) {
      await onStep({
        array: [...array],
        currentIndex: i,
        checkedIndices: [...checkedIndices],
        foundIndex: i,
        eliminatedIndices: [],
        message: `Found ${target} at index ${i}!`,
        isComplete: true,
      });
      return;
    }
  }

  await onStep({
    array: [...array],
    currentIndex: -1,
    checkedIndices: [...checkedIndices],
    foundIndex: null,
    eliminatedIndices: Array.from({ length: array.length }, (_, i) => i),
    message: `${target} not found in array`,
    isComplete: true,
  });
}

export async function binarySearch(
  arr: number[],
  target: number,
  onStep: SearchCallback
) {
  // Binary search requires sorted array
  const array = [...arr].sort((a, b) => a - b);
  let left = 0;
  let right = array.length - 1;
  const checkedIndices: number[] = [];
  const eliminatedIndices: number[] = [];

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);

    if (!checkedIndices.includes(mid)) {
      checkedIndices.push(mid);
    }

    await onStep({
      array: [...array],
      currentIndex: mid,
      checkedIndices: [...checkedIndices],
      foundIndex: null,
      eliminatedIndices: [...eliminatedIndices],
      message: `Checking middle index ${mid}: value is ${array[mid]}. Searching range [${left}, ${right}]`,
      isComplete: false,
    });

    if (array[mid] === target) {
      await onStep({
        array: [...array],
        currentIndex: mid,
        checkedIndices: [...checkedIndices],
        foundIndex: mid,
        eliminatedIndices: [...eliminatedIndices],
        message: `Found ${target} at index ${mid}!`,
        isComplete: true,
      });
      return;
    } else if (array[mid] < target) {
      // Eliminate left half
      for (let i = left; i <= mid; i++) {
        if (!eliminatedIndices.includes(i)) {
          eliminatedIndices.push(i);
        }
      }
      left = mid + 1;

      await onStep({
        array: [...array],
        currentIndex: mid,
        checkedIndices: [...checkedIndices],
        foundIndex: null,
        eliminatedIndices: [...eliminatedIndices],
        message: `${array[mid]} < ${target}, search right half`,
        isComplete: false,
      });
    } else {
      // Eliminate right half
      for (let i = mid; i <= right; i++) {
        if (!eliminatedIndices.includes(i)) {
          eliminatedIndices.push(i);
        }
      }
      right = mid - 1;

      await onStep({
        array: [...array],
        currentIndex: mid,
        checkedIndices: [...checkedIndices],
        foundIndex: null,
        eliminatedIndices: [...eliminatedIndices],
        message: `${array[mid]} > ${target}, search left half`,
        isComplete: false,
      });
    }
  }

  await onStep({
    array: [...array],
    currentIndex: -1,
    checkedIndices: [...checkedIndices],
    foundIndex: null,
    eliminatedIndices: Array.from({ length: array.length }, (_, i) => i),
    message: `${target} not found in sorted array`,
    isComplete: true,
  });
}
