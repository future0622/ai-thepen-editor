export type OperationProcessVO<T> = {
  isSubmitting: boolean;
  progress: {
    completeMilSec: number;
    maxProgress: number;
    currentProgress: number;
  };
  results: string[];
  converted: T;
};
