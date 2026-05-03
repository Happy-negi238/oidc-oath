import Joi from "joi";
import BaseDto from "../../../common/dto/base.dto.js";

class SignInDto extends BaseDto {
    static schema = Joi.object({
        email: Joi.string().max(50).min(4).email().required(),
        password: Joi.string().length(8).required(),
    })
}

export default SignInDto;
