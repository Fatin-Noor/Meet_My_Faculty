import User from '../models/User.js';
import Concern from '../models/Concern.js';
import SupportCase from '../models/SupportCase.js';
import { canReadCase, caseFilterFor, httpError } from '../utils/http.js';
import { assertValidId as requireId } from '../utils/serviceAccess.js';
const ownFacultyCase = async (id, user) => {
  requireId(id, 'case');
  const supportCase = await SupportCase.findOne({
    _id: id,
    faculty: user._id
  });
  if (!supportCase) throw httpError('Case not found.', 404);
  return supportCase;
};
export async function createCase({
  body,
  user
}) {
  const {
    concernId,
    facultyId
  } = body;
  requireId(concernId, 'concern');
  requireId(facultyId, 'faculty');
  const concern = await Concern.findOne({
    _id: concernId,
    student: user._id
  });
  const faculty = await User.findOne({
    _id: facultyId,
    role: 'faculty',
    isActive: true
  });
  if (!concern || !faculty) throw httpError('Concern or faculty member not found.', 404);
  const supportCase = await SupportCase.create({
    student: user._id,
    faculty: faculty._id,
    concern: concern._id,
    course: concern.course,
    topic: (concern.confirmedTopics || []).join(', '),
    events: [{
      action: 'Case created',
      detail: `Support request sent to ${faculty.name}.`,
      actor: user._id
    }]
  });
  concern.status = 'Matched';
  await concern.save();
  return {
    supportCase,
    message: `Support case ${supportCase.caseCode} created.`
  };
}
export async function listCases({
  user
}) {
  return {
    cases: await SupportCase.find(caseFilterFor(user)).populate('student', 'name email department semester').populate('faculty', 'name email department expertise').populate('concern', 'course category urgency description confirmedTopics type').sort({
      updatedAt: -1
    })
  };
}
export async function getCase({
  params,
  user
}) {
  requireId(params.id, 'case');
  const supportCase = await SupportCase.findById(params.id).populate('student', 'name email department semester').populate('faculty', 'name email department expertise').populate('concern');
  if (!supportCase || !canReadCase(supportCase, user)) throw httpError('Case not found.', 404);
  const data = supportCase.toObject();
  if (user.role === 'student') data.privateNotes = [];
  return {
    supportCase: data
  };
}
export async function changeCaseStatus({
  params,
  body,
  user
}) {
  if (!['Under Review', 'Accepted', 'In Progress', 'Resolved', 'Reopened', 'Declined'].includes(body.status)) throw httpError('Unsupported case status.');
  requireId(params.id, 'case');
  const supportCase = await SupportCase.findById(params.id);
  if (!supportCase || user.role === 'faculty' && String(supportCase.faculty) !== String(user._id)) throw httpError('Case not found.', 404);
  supportCase.status = body.status;
  supportCase.events.push({
    action: 'Status changed',
    detail: `Case status changed to ${body.status}.`,
    actor: user._id
  });
  if (user.role === 'faculty') supportCase.lastFacultyResponseAt = new Date();
  await supportCase.save();
  return {
    supportCase,
    message: 'Case status updated.'
  };
}
export async function addNote({
  params,
  body,
  user
}) {
  const supportCase = await ownFacultyCase(params.id, user);
  if (!body.text?.trim()) throw httpError('Note text is required.');
  supportCase.privateNotes.push({
    text: body.text.trim(),
    faculty: user._id
  });
  supportCase.events.push({
    action: 'Private note added',
    detail: 'Faculty added a private note.',
    actor: user._id
  });
  supportCase.lastFacultyResponseAt = new Date();
  await supportCase.save();
  return {
    message: 'Private note saved.'
  };
}
export async function saveSummary({
  params,
  body,
  user
}) {
  const supportCase = await ownFacultyCase(params.id, user);
  if (!body.text?.trim()) throw httpError('Summary text is required.');
  supportCase.sessionSummary = {
    text: body.text.trim(),
    approved: true,
    approvedAt: new Date()
  };
  supportCase.events.push({
    action: 'Session summary approved',
    detail: 'Faculty approved the session summary.',
    actor: user._id
  });
  supportCase.lastFacultyResponseAt = new Date();
  await supportCase.save();
  return {
    message: 'Session summary saved and approved.',
    sessionSummary: supportCase.sessionSummary
  };
}
export async function escalateCase({
  params,
  body,
  user
}) {
  requireId(params.id, 'case');
  const supportCase = await SupportCase.findById(params.id);
  if (!supportCase) throw httpError('Case not found.', 404);
  supportCase.escalatedAt = new Date();
  supportCase.events.push({
    action: 'Case escalated',
    detail: body.reason || 'Case escalated by administrator.',
    actor: user._id
  });
  await supportCase.save();
  return {
    message: 'Case escalated.',
    supportCase
  };
}
export async function reassignCase({
  params,
  body,
  user
}) {
  requireId(params.id, 'case');
  requireId(body.facultyId, 'faculty');
  const [faculty, supportCase] = await Promise.all([User.findOne({
    _id: body.facultyId,
    role: 'faculty',
    isActive: true
  }), SupportCase.findById(params.id)]);
  if (!faculty || !supportCase) throw httpError('Faculty member or case not found.', 404);
  const previousFaculty = supportCase.faculty;
  supportCase.faculty = faculty._id;
  supportCase.events.push({
    action: 'Case reassigned',
    detail: `Case reassigned from ${previousFaculty} to ${faculty.name}.`,
    actor: user._id
  });
  await supportCase.save();
  return {
    message: `Case reassigned to ${faculty.name}.`,
    supportCase
  };
}
export async function addTask({
  params,
  body,
  user
}) {
  const supportCase = await ownFacultyCase(params.id, user);
  if (!body.title?.trim()) throw httpError('Task title is required.');
  supportCase.tasks.push({
    title: body.title.trim(),
    description: body.description || '',
    dueDate: body.dueDate || undefined
  });
  supportCase.events.push({
    action: 'Recovery task added',
    detail: `Task added: ${body.title.trim()}`,
    actor: user._id
  });
  await supportCase.save();
  return {
    tasks: supportCase.tasks,
    message: 'Recovery task added.'
  };
}
export async function updateTask({
  params,
  body,
  user
}) {
  requireId(params.id, 'case');
  const supportCase = await SupportCase.findById(params.id);
  if (!supportCase || !canReadCase(supportCase, user)) throw httpError('Case not found.', 404);
  const task = supportCase.tasks.id(params.taskId);
  if (!task) throw httpError('Task not found.', 404);
  if (!['Not Started', 'In Progress', 'Completed'].includes(body.status)) throw httpError('Invalid task status.');
  task.status = body.status;
  supportCase.events.push({
    action: 'Task updated',
    detail: `Task ${task.title}: ${task.status}`,
    actor: user._id
  });
  await supportCase.save();
  return {
    tasks: supportCase.tasks,
    message: 'Task updated.'
  };
}
export async function addResource({
  params,
  body,
  user
}) {
  const supportCase = await ownFacultyCase(params.id, user);
  if (!body.title?.trim() || !body.url?.trim()) throw httpError('Resource title and URL are required.');
  supportCase.resources.push({
    title: body.title.trim(),
    url: body.url.trim(),
    type: body.type || 'Link'
  });
  await supportCase.save();
  return {
    resources: supportCase.resources,
    message: 'Resource added.'
  };
}
