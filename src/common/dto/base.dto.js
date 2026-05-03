import Joi from "joi";

class BaseDto {
    static schema = Joi.object({});

    static validate(data) {
        const { error, value } = this.schema.validate(data, {
            abortEarly: false,
            stripUnknown: true,
        })

        if (error) {
            const message = error.details.map(item => item.message);
            return { error: message, value: null }
        }
        return { error: null, value }
    }
}

export default BaseDto;
