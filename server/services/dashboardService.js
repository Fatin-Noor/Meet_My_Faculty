import User from '../models/User.js';
import Concern from '../models/Concern.js';
import SupportCase from '../models/SupportCase.js';
import Meeting from '../models/Meeting.js';
import { caseFilterFor, publicUser } from '../utils/http.js';
export async function dashboard({
  user
}) {
  const filter = caseFilterFor(user);
  const [recentCases, totalCases, openCases, upcomingMeetings, concerns] = await Promise.all([SupportCase.find(filter).sort({
    updatedAt: -1
  }).limit(6).populate('student', 'name').populate('faculty', 'name'), SupportCase.countDocuments(filter), SupportCase.countDocuments({
    ...filter,
    status: {
      $nin: ['Resolved', 'Declined']
    }
  }), Meeting.find({
    ...filter,
    startsAt: {
      $gte: new Date()
    },
    status: {
      $in: ['Requested', 'Confirmed']
    }
  }).populate('student', 'name').populate('faculty', 'name').limit(5).sort({
    startsAt: 1
  }), user.role === 'student' ? Concern.countDocuments({
    student: user._id
  }) : 0]);
  return {
    user: publicUser(user),
    stats: {
      totalCases,
      openCases,
      concerns
    },
    recentCases,
    upcomingMeetings
  };
}
export async function adminFaculty() {
  const faculty = await User.find({
    role: 'faculty',
    isActive: true
  });
  return {
    faculty: faculty.map(publicUser)
  };
}
