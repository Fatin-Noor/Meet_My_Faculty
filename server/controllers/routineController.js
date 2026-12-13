import * as routineService from '../services/routineService.js';
import { createServiceHandler } from './controllerFactory.js';
export const handle = createServiceHandler(routineService);
