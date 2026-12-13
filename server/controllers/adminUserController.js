import * as userService from '../services/userService.js';
import { createServiceHandler } from './controllerFactory.js';
export const handle = createServiceHandler(userService);
