import Concern from '../models/Concern.js';
import SupportCase from '../models/SupportCase.js';
import User from '../models/User.js';
import { calculateMatch, detectTopics } from '../utils/topicMatcher.js';
import { httpError, isValidId, publicUser } from '../utils/http.js';
import { assertValidId as requireId } from '../utils/serviceAccess.js';
export async function createConcern({
  body,
  user
}) {
  const {
    course,
    category,
    urgency,
    description,
    confirmedTopics,
    type = 'support'
  } = body;
  if (!course || !category || !description) throw httpError('Course, category, and description are required.');
  const detectedTopics = detectTopics(description);
  const concern = await Concern.create({
    student: user._id,
    type: type === 'anonymous' ? 'anonymous' : 'support',
    course,
    category,
    urgency: ['Low', 'Normal', 'High'].includes(urgency) ? urgency : 'Normal',
    description,
    detectedTopics,
    confirmedTopics: Array.isArray(confirmedTopics) ? confirmedTopics : detectedTopics,
    anonymousAlias: 'Anonymous student'
  });
  return {
    concern,
    message: 'Academic concern submitted.'
  };
}
export const myConcerns = async ({
  user
}) => ({
  concerns: await Concern.find({
    student: user._id
  }).sort({
    createdAt: -1
  })
});
export async function anonymousConcerns() {
  const concerns = await Concern.find({
    type: 'anonymous',
    status: {
      $in: ['Submitted', 'Matched']
    }
  }).sort({
    createdAt: -1
  }).lean();
  return {
    concerns: concerns.map(({
      student,
      ...item
    }) => item)
  };
}
export async function answerConcern({
  params,
  body,
  user
}) {
  requireId(params.id, 'question');
  if (!body.response?.trim()) throw httpError('A response is required.');
  const concern = await Concern.findOne({
    _id: params.id,
    type: 'anonymous'
  });
  if (!concern) throw httpError('Anonymous question not found.', 404);
  concern.facultyResponse = body.response.trim();
  concern.respondedBy = user._id;
  concern.respondedAt = new Date();
  concern.status = 'Matched';
  await concern.save();
  return {
    message: 'Academic response submitted.',
    concern: {
      id: concern._id,
      facultyResponse: concern.facultyResponse,
      respondedAt: concern.respondedAt
    }
  };
}
export async function convertConcern({
  params,
  user
}) {
  requireId(params.id, 'concern');
  const concern = await Concern.findOne({
    _id: params.id,
    student: user._id
  });
  if (!concern) throw httpError('Concern not found.', 404);
  concern.type = 'support';
  concern.status = 'Submitted';
  await concern.save();
  return {
    concern,
    message: 'Question converted to a private support concern.'
  };
}
export async function recommendations({
  params,
  user
}) {
  requireId(params.concernId, 'concern');
  const concern = await Concern.findOne({
    _id: params.concernId,
    student: user._id
  });
  if (!concern) throw httpError('Concern not found.', 404);
  const faculty = await User.find({
    role: 'faculty',
    isActive: true
  });
  const workloadRows = await SupportCase.aggregate([{
    $match: {
      status: {
        $in: ['Submitted', 'Under Review', 'Accepted', 'In Progress']
      }
    }
  }, {
    $group: {
      _id: '$faculty',
      count: {
        $sum: 1
      }
    }
  }]);
  const workload = new Map(workloadRows.map(row => [String(row._id), row.count]));
  const results = faculty.map(person => {
    person._activeCases = workload.get(String(person._id)) || 0;
    return {
      faculty: publicUser(person),
      ...calculateMatch(person, concern)
    };
  }).sort((a, b) => b.score - a.score);
  return {
    recommendations: results,
    concern: {
      id: concern._id,
      course: concern.course,
      topics: concern.confirmedTopics
    }
  };
}
