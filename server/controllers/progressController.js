import * as progressService from '../services/progressService.js';
import { createServiceHandler } from './controllerFactory.js';
export const handle = createServiceHandler(progressService);
