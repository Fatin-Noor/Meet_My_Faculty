import User from '../models/User.js';
import ConnectionRequest from '../models/ConnectionRequest.js';
import { httpError } from '../utils/http.js';
import { assertValidId as id } from '../utils/serviceAccess.js';
export async function createConnectionRequest({
  body,
  user
}) {
  id(body.faculty, 'faculty');
  if (!body.reason) throw httpError('A connection reason is required.');
  const faculty = await User.findOne({
    _id: body.faculty,
    role: 'faculty',
    accountStatus: 'approved'
  });
  if (!faculty) throw httpError('Faculty member not found.', 404);
  const request = await ConnectionRequest.create({
    ...body,
    student: user._id
  });
  return {
    request,
    message: 'Faculty connection request sent.'
  };
}
export const myConnectionRequests = async ({
  user
}) => ({
  requests: await ConnectionRequest.find({
    student: user._id
  }).populate('faculty', 'name email').sort({
    createdAt: -1
  })
});
export const facultyConnectionRequests = async ({
  user
}) => ({
  requests: await ConnectionRequest.find({
    faculty: user._id
  }).populate('student', 'name email studentId').sort({
    createdAt: -1
  })
});
export async function updateConnectionRequest({
  params,
  body,
  user
}) {
  id(params.id, 'request');
  const request = await ConnectionRequest.findOne({
    _id: params.id,
    faculty: user._id
  });
  if (!request) throw httpError('Connection request not found.', 404);
  if (!['approved', 'rejected', 'recommended'].includes(body.status)) throw httpError('Choose a valid response.');
  request.status = body.status;
  request.facultyResponse = body.facultyResponse || '';
  await request.save();
  return {
    request,
    message: 'Connection request updated.'
  };
}
