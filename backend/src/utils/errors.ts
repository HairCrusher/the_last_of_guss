export class AppError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const assert = (condition: unknown, statusCode: number, message: string): void => {
  if (!condition) {
    throw new AppError(statusCode, message);
  }
};
