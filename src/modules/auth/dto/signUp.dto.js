import Joi from "joi";
import BaseDto from "../../../common/dto/base.dto.js";

class SignUpDto extends BaseDto {
    static schema = Joi.object({
        firstName: Joi.string().max(50).min(2).required(),
        lastName: Joi.string().max(50).min(2).optional(),
        email: Joi.string().max(50).min(4).email().required(),
        password: Joi.string().length(8).required(),
    })
}

export default SignUpDto;
