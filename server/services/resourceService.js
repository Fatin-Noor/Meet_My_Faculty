import Resource from '../models/Resource.js';
import ResourceAccessRequest from '../models/ResourceAccessRequest.js';
import { httpError } from '../utils/http.js';
import { assertValidId as id, isOwner as owner } from '../utils/serviceAccess.js';
export const listResources = async ({
  query,
  user
}) => ({
  resources: await Resource.find({
    ...(query.semester ? {
      semester: query.semester
    } : {}),
    $or: [{
      isRestricted: false
    }, {
      faculty: user?._id
    }]
  }).populate('faculty', 'name email').sort({
    createdAt: -1
  })
});
export async function getResource({
  params,
  user
}) {
  id(params.id, 'resource');
  const resource = await Resource.findById(params.id).populate('faculty', 'name email');
  if (!resource) throw httpError('Resource not found.', 404);
  if (resource.isRestricted && !owner(resource, user)) throw httpError('Request access to this restricted resource first.', 403);
  return {
    resource
  };
}
export async function createResource({
  body,
  user
}) {
  if (!body.title || !body.resourceUrl) throw httpError('Title and resource URL are required.');
  return {
    resource: await Resource.create({
      ...body,
      faculty: user._id
    }),
    message: 'Resource shared.'
  };
}
export async function updateResource({
  params,
  body,
  user
}) {
  id(params.id, 'resource');
  const resource = await Resource.findById(params.id);
  if (!resource || !owner(resource, user)) throw httpError('Resource not found.', 404);
  Object.assign(resource, body);
  await resource.save();
  return {
    resource,
    message: 'Resource updated.'
  };
}
export async function deleteResource({
  params,
  user
}) {
  id(params.id, 'resource');
  const resource = await Resource.findById(params.id);
  if (!resource || !owner(resource, user)) throw httpError('Resource not found.', 404);
  await resource.deleteOne();
  return {
    message: 'Resource deleted.'
  };
}
export async function requestResourceAccess({
  body,
  user
}) {
  id(body.resource, 'resource');
  const resource = await Resource.findById(body.resource);
  if (!resource || !resource.isRestricted) throw httpError('Restricted resource not found.', 404);
  if (await ResourceAccessRequest.findOne({
    student: user._id,
    resource: resource._id,
    status: 'pending'
  })) throw httpError('A pending access request already exists.', 409);
  const request = await ResourceAccessRequest.create({
    ...body,
    student: user._id,
    resource: resource._id,
    studentId: user.studentId,
    department: user.department,
    semester: user.semester
  });
  return {
    request,
    message: 'Resource access request sent.'
  };
}
export const myResourceRequests = async ({
  user
}) => ({
  requests: await ResourceAccessRequest.find({
    student: user._id
  }).populate('resource').sort({
    createdAt: -1
  })
});
export const facultyResourceRequests = async ({
  user
}) => ({
  requests: await ResourceAccessRequest.find().populate({
    path: 'resource',
    match: {
      faculty: user._id
    }
  }).populate('student', 'name email studentId').sort({
    createdAt: -1
  }).then(requests => requests.filter(request => request.resource))
});
export async function updateResourceRequest({
  params,
  body,
  user
}) {
  id(params.id, 'request');
  const request = await ResourceAccessRequest.findById(params.id).populate('resource');
  if (!request || !request.resource || !owner(request.resource, user)) throw httpError('Resource access request not found.', 404);
  if (!['approved', 'rejected'].includes(body.status)) throw httpError('Choose approved or rejected.');
  request.status = body.status;
  request.facultyResponse = body.facultyResponse || '';
  await request.save();
  return {
    request,
    message: 'Resource request updated.'
  };
}
