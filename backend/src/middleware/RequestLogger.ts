import pinoHttp from "pino-http";
import logger from "../utils/Logger";

const requestLogger = pinoHttp({ logger });

export default requestLogger;