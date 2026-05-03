class ApiResponse{
    static ok(res, statusCode, message, data = null){
        return res.status(statusCode).json({
            success: true,
            message,
            data
        })
    }

    static created(res, statusCode, message, data= null){
        return res.status(statusCode).json({
            success: true,
            message,
            data
        })
    }
}

export default ApiResponse;
