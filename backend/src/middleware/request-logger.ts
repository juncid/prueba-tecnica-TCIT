import PinoHttp from "pino-http";
import logger from "../utils/logger";

const requestLoggerMiddleware = PinoHttp({logger});

export default requestLoggerMiddleware;