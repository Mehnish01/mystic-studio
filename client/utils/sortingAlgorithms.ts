export interface ArrayElement {
  value: number;
  originalIndex: number;
}

export interface Step {
  array: ArrayElement[];
  comparingIndices: number[];
  swappingIndices: number[];
  sortedIndices: number[];
  message: string;
}

type StepCallback = (step: Step) => Promise<void>;

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function bubbleSort(arr: ArrayElement[], onStep: StepCallback) {
  const array = [...arr];
  const steps: Step[] = [];
  let stepIndex = 0;

  for (let i = 0; i < array.length; i++) {
    for (let j = 0; j < array.length - i - 1; j++) {
      await onStep({
        array: [...array],
        comparingIndices: [j, j + 1],
        swappingIndices: [],
        sortedIndices: Array.from({ length: i }, (_, k) => array.length - 1 - k),
        message: `Comparing ${array[j].value} and ${array[j + 1].value}`,
      });

      if (array[j].value > array[j + 1].value) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        await onStep({
          array: [...array],
          comparingIndices: [],
          swappingIndices: [j, j + 1],
          sortedIndices: Array.from({ length: i }, (_, k) => array.length - 1 - k),
          message: `Swapped ${array[j + 1].value} and ${array[j].value}`,
        });
      }
    }
  }

  await onStep({
    array: [...array],
    comparingIndices: [],
    swappingIndices: [],
    sortedIndices: Array.from({ length: array.length }, (_, i) => i),
    message: "Sorting complete!",
  });
}

export async function selectionSort(arr: ArrayElement[], onStep: StepCallback) {
  const array = [...arr];

  for (let i = 0; i < array.length - 1; i++) {
    let minIndex = i;

    for (let j = i + 1; j < array.length; j++) {
      await onStep({
        array: [...array],
        comparingIndices: [minIndex, j],
        swappingIndices: [],
        sortedIndices: Array.from({ length: i }, (_, k) => k),
        message: `Comparing ${array[j].value} with min ${array[minIndex].value}`,
      });

      if (array[j].value < array[minIndex].value) {
        minIndex = j;
      }
    }

    if (minIndex !== i) {
      [array[i], array[minIndex]] = [array[minIndex], array[i]];
      await onStep({
        array: [...array],
        comparingIndices: [],
        swappingIndices: [i, minIndex],
        sortedIndices: Array.from({ length: i + 1 }, (_, k) => k),
        message: `Swapped ${array[minIndex].value} into position`,
      });
    } else {
      await onStep({
        array: [...array],
        comparingIndices: [],
        swappingIndices: [],
        sortedIndices: Array.from({ length: i + 1 }, (_, k) => k),
        message: `${array[i].value} is in correct position`,
      });
    }
  }

  await onStep({
    array: [...array],
    comparingIndices: [],
    swappingIndices: [],
    sortedIndices: Array.from({ length: array.length }, (_, i) => i),
    message: "Sorting complete!",
  });
}

export async function insertionSort(arr: ArrayElement[], onStep: StepCallback) {
  const array = [...arr];

  for (let i = 1; i < array.length; i++) {
    const key = array[i];
    let j = i - 1;

    await onStep({
      array: [...array],
      comparingIndices: [i],
      swappingIndices: [],
      sortedIndices: Array.from({ length: i }, (_, k) => k),
      message: `Inserting ${key.value} into sorted portion`,
    });

    while (j >= 0 && array[j].value > key.value) {
      await onStep({
        array: [...array],
        comparingIndices: [j, j + 1],
        swappingIndices: [],
        sortedIndices: Array.from({ length: i }, (_, k) => k),
        message: `Comparing ${array[j].value} with ${key.value}`,
      });

      array[j + 1] = array[j];
      j--;

      await onStep({
        array: [...array],
        comparingIndices: [],
        swappingIndices: [j + 1],
        sortedIndices: Array.from({ length: i }, (_, k) => k),
        message: `Shifted ${array[j + 1].value} to the right`,
      });
    }

    array[j + 1] = key;
    await onStep({
      array: [...array],
      comparingIndices: [],
      swappingIndices: [],
      sortedIndices: Array.from({ length: i + 1 }, (_, k) => k),
      message: `Inserted ${key.value} in position`,
    });
  }

  await onStep({
    array: [...array],
    comparingIndices: [],
    swappingIndices: [],
    sortedIndices: Array.from({ length: array.length }, (_, i) => i),
    message: "Sorting complete!",
  });
}

async function mergeSortHelper(
  array: ArrayElement[],
  left: number,
  right: number,
  onStep: StepCallback,
  sortedIndices: number[]
) {
  if (left < right) {
    const mid = Math.floor((left + right) / 2);

    await mergeSortHelper(array, left, mid, onStep, sortedIndices);
    await mergeSortHelper(array, mid + 1, right, onStep, sortedIndices);

    const leftArr = array.slice(left, mid + 1);
    const rightArr = array.slice(mid + 1, right + 1);
    let i = 0, j = 0, k = left;

    while (i < leftArr.length && j < rightArr.length) {
      await onStep({
        array: [...array],
        comparingIndices: [left + i, mid + 1 + j],
        swappingIndices: [],
        sortedIndices: [...sortedIndices],
        message: `Comparing ${leftArr[i].value} and ${rightArr[j].value}`,
      });

      if (leftArr[i].value <= rightArr[j].value) {
        array[k++] = leftArr[i++];
      } else {
        array[k++] = rightArr[j++];
      }

      await onStep({
        array: [...array],
        comparingIndices: [],
        swappingIndices: [],
        sortedIndices: [...sortedIndices],
        message: `Merged element into position`,
      });
    }

    while (i < leftArr.length) {
      array[k++] = leftArr[i++];
    }

    while (j < rightArr.length) {
      array[k++] = rightArr[j++];
    }
  }
}

export async function mergeSort(arr: ArrayElement[], onStep: StepCallback) {
  const array = [...arr];
  await mergeSortHelper(array, 0, array.length - 1, onStep, []);

  await onStep({
    array: [...array],
    comparingIndices: [],
    swappingIndices: [],
    sortedIndices: Array.from({ length: array.length }, (_, i) => i),
    message: "Sorting complete!",
  });
}

async function quickSortHelper(
  array: ArrayElement[],
  low: number,
  high: number,
  onStep: StepCallback,
  sortedIndices: number[]
) {
  if (low < high) {
    const pi = await partition(array, low, high, onStep, sortedIndices);

    await quickSortHelper(array, low, pi - 1, onStep, sortedIndices);
    await quickSortHelper(array, pi + 1, high, onStep, sortedIndices);
  }
}

async function partition(
  array: ArrayElement[],
  low: number,
  high: number,
  onStep: StepCallback,
  sortedIndices: number[]
) {
  const pivot = array[high].value;
  let i = low - 1;

  for (let j = low; j < high; j++) {
    await onStep({
      array: [...array],
      comparingIndices: [j, high],
      swappingIndices: [],
      sortedIndices: [...sortedIndices],
      message: `Comparing ${array[j].value} with pivot ${pivot}`,
    });

    if (array[j].value < pivot) {
      i++;
      [array[i], array[j]] = [array[j], array[i]];

      await onStep({
        array: [...array],
        comparingIndices: [],
        swappingIndices: [i, j],
        sortedIndices: [...sortedIndices],
        message: `Swapped ${array[j].value} and ${array[i].value}`,
      });
    }
  }

  [array[i + 1], array[high]] = [array[high], array[i + 1]];
  await onStep({
    array: [...array],
    comparingIndices: [],
    swappingIndices: [i + 1, high],
    sortedIndices: [...sortedIndices],
    message: `Pivot ${pivot} in correct position`,
  });

  return i + 1;
}

export async function quickSort(arr: ArrayElement[], onStep: StepCallback) {
  const array = [...arr];
  await quickSortHelper(array, 0, array.length - 1, onStep, []);

  await onStep({
    array: [...array],
    comparingIndices: [],
    swappingIndices: [],
    sortedIndices: Array.from({ length: array.length }, (_, i) => i),
    message: "Sorting complete!",
  });
}
