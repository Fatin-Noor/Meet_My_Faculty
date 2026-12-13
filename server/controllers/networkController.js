import * as networkService from '../services/networkService.js';
import { createServiceHandler } from './controllerFactory.js';
export const handle = createServiceHandler(networkService);
