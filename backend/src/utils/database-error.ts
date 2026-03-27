import { AppError } from "./app-error";

export class DatabaseError extends AppError {
    constructor(message = "The database is currently unavailable. Please retry later.") {
        super(message,503, "service-unavailable","Service Unavailable" );
        Object.setPrototypeOf(this, DatabaseError.prototype);
    }
}