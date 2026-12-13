import * as resourceService from '../services/resourceService.js';
import { createServiceHandler } from './controllerFactory.js';
export const handle = createServiceHandler(resourceService);
