// Compatibility exports for the original /api endpoints.
export { register, login, me, updateProfile } from './compassAuthService.js';
export { createConcern, myConcerns, anonymousConcerns, answerConcern, convertConcern, recommendations } from './concernService.js';
export { createCase, listCases, getCase, changeCaseStatus, addNote, saveSummary, escalateCase, reassignCase, addTask, updateTask, addResource } from './supportCaseService.js';
export { listMeetings, createMeeting, updateMeeting } from './meetingService.js';
export { progress } from './progressService.js';
export { submitFeedback, listFeedback } from './feedbackService.js';
export { dashboard, adminFaculty } from './dashboardService.js';
