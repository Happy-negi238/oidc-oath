import Joi from "joi";
import BaseDto from "../../../common/dto/base.dto.js";

class RegisterDto extends BaseDto {
    static schema = Joi.object({
        name: Joi.string()
            .max(50)
            .required()
            .trim(),

        applicationUrl: Joi.string()
            .uri()
            .required()
            .trim(),

        email: Joi.string()
            .email()
            .max(60)
            .required()
            .min(4)
            .trim(),

        redirectUri: Joi.string()
            .uri()
            .required()
            .min(4)
            .trim()
    })
}

export default RegisterDto;
