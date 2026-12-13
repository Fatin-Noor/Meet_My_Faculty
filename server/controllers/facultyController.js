import * as userService from '../services/userService.js';
import * as facultyService from '../services/facultyService.js';
import * as facultySearchService from '../services/facultySearchService.js';
import { createServiceHandler } from './controllerFactory.js';
export const handle = createServiceHandler(userService, facultyService, facultySearchService);
