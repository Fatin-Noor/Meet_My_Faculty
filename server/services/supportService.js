import User from '../models/User.js';
import SupportRequest from '../models/SupportRequest.js';
import { httpError } from '../utils/http.js';
import { assertValidId as id } from '../utils/serviceAccess.js';
export async function createSupportRequest({
  body,
  user
}) {
  id(body.faculty, 'faculty');
  for (const key of ['courseName', 'category', 'explanation']) if (!String(body[key] || '').trim()) throw httpError(`${key} is required.`);
  const faculty = await User.findOne({
    _id: body.faculty,
    role: 'faculty',
    accountStatus: 'approved',
    isActive: true
  });
  if (!faculty) throw httpError('Faculty member not found.', 404);
  const request = await SupportRequest.create({
    student: user._id,
    faculty: faculty._id,
    courseName: body.courseName,
    category: body.category,
    urgency: ['low', 'medium', 'high', 'urgent'].includes(body.urgency) ? body.urgency : 'medium',
    explanation: body.explanation,
    preferredContact: ['online', 'in_person', 'either'].includes(body.preferredContact) ? body.preferredContact : 'either',
    preferredTime: body.preferredTime || ''
  });
  return {
    request,
    message: 'Private support request sent.'
  };
}
export const mySupportRequests = async ({
  user
}) => ({
  requests: await SupportRequest.find({
    student: user._id
  }).populate('faculty', 'name email department designation').sort({
    lastActivityAt: -1
  })
});
export const facultySupportRequests = async ({
  user
}) => ({
  requests: await SupportRequest.find(user.role === 'admin' ? {} : {
    faculty: user._id
  }).populate('student', 'name email studentId department semester').populate('faculty', 'name email department').sort({
    lastActivityAt: -1
  })
});
export async function updateSupportRequest({
  params,
  body,
  user
}) {
  id(params.id, 'request');
  const filter = user.role === 'admin' ? {
    _id: params.id
  } : {
    _id: params.id,
    faculty: user._id
  };
  const request = await SupportRequest.findOne(filter);
  if (!request) throw httpError('Support request not found.', 404);
  const allowed = ['under_review', 'accepted', 'rejected', 'more_information_needed', 'in_progress', 'resolved', 'closed'];
  if (!allowed.includes(body.status)) throw httpError('Choose a valid support status.');
  request.status = body.status;
  if (body.facultyResponse !== undefined) request.facultyResponse = String(body.facultyResponse).slice(0, 3000);
  request.lastActivityAt = new Date();
  await request.save();
  return {
    request,
    message: 'Support request updated.'
  };
}
export async function addSupportMessage({
  params,
  body,
  user
}) {
  id(params.id, 'request');
  const request = await SupportRequest.findOne({
    _id: params.id,
    $or: [{
      student: user._id
    }, {
      faculty: user._id
    }]
  });
  if (!request) throw httpError('Support request not found.', 404);
  const text = String(body.text || '').trim();
  if (!text) throw httpError('Message cannot be empty.');
  if (['resolved', 'closed', 'rejected'].includes(request.status)) throw httpError('This support request is closed for replies.', 409);
  request.messages.push({
    sender: user._id,
    senderRole: user.role,
    text
  });
  request.lastActivityAt = new Date();
  await request.save();
  return {
    request,
    message: 'Private message sent.'
  };
}
export async function getSupportRequest({
  params,
  user
}) {
  id(params.id, 'request');
  const filter = user.role === 'admin' ? {
    _id: params.id
  } : {
    _id: params.id,
    $or: [{
      student: user._id
    }, {
      faculty: user._id
    }]
  };
  const request = await SupportRequest.findOne(filter).populate('student', 'name email studentId').populate('faculty', 'name email department designation').populate('messages.sender', 'name role');
  if (!request) throw httpError('Support request not found.', 404);
  return {
    request
  };
}
