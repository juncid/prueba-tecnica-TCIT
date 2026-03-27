import { AppError } from "./AppError";

export class DatabaseError extends AppError {
  constructor(message = "The database is currently unavailable. Please retry later.") {
    super(message, 503, "/problems/service-unavailable", "Service Unavailable");
    Object.setPrototypeOf(this, DatabaseError.prototype);
  }
}
