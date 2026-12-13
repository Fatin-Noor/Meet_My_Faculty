import * as authService from '../services/authService.js';
import { createServiceHandler } from './controllerFactory.js';
export const handle = createServiceHandler(authService);
