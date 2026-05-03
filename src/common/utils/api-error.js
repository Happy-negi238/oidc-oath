class ApiError extends Error{
    constructor(statusCode, message){
        super(message);
        this.statusCode = statusCode;
        Error.captureStackTrace(this, this.constructor);
    }

    static badRequest(message = "Bad Request"){
        return new ApiError(400, message);
    }

    static conflict(message = "Conflict"){
        return new ApiError(409, message);
    }

    static Unauthorized(message = "Unauthorized"){
        return new ApiError(401, message);
    }

    static noContent(message = "Failed to load"){
        return new ApiError(500, message);
    }
}

export default ApiError;
