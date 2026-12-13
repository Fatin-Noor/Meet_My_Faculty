import * as forumService from '../services/forumService.js';
import { createServiceHandler } from './controllerFactory.js';
export const handle = createServiceHandler(forumService);
