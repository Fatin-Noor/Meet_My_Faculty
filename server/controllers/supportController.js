import * as supportService from '../services/supportService.js';
import { createServiceHandler } from './controllerFactory.js';
export const handle = createServiceHandler(supportService);
