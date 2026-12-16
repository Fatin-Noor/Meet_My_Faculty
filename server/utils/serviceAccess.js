import { httpError, isValidId } from './http.js';
export function assertValidId(value, label = 'record') {
  if (!isValidId(value)) {
    throw httpError(`Invalid ${label} ID.`);
  }
}
export function isOwner(item, user, field = 'faculty') {
  return user.role === 'admin' || String(item[field]?._id || item[field]) === String(user._id);
}
