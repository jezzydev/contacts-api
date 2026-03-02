class NotFoundError extends Error {
    constructor(message) {
        super(message);
        this.status = 404;
        this.message = message;
    }
}

class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.status = 400;
        this.message = message;
    }
}

export { NotFoundError, ValidationError };
