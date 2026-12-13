import * as announcementService from '../services/announcementService.js';
import { createServiceHandler } from './controllerFactory.js';
export const handle = createServiceHandler(announcementService);
