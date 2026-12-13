import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { httpError, publicUser } from '../utils/http.js';
const tokenFor = id => jwt.sign({
  id
}, process.env.JWT_SECRET, {
  expiresIn: '7d'
});
export async function register({
  body
}) {
  const {
    name,
    email,
    password,
    role = 'student'
  } = body;
  if (!name || !email || !password) throw httpError('Name, email, and password are required.');
  if (String(password).length < 8) throw httpError('Password must be at least 8 characters.');
  if (!['student', 'faculty'].includes(role)) throw httpError('Only student and faculty self-registration is allowed.');
  const normalized = String(email).toLowerCase().trim();
  if (await User.findOne({
    email: normalized
  })) throw httpError('An account with this email already exists.', 409);
  const user = await User.create({
    name,
    email: normalized,
    password: await bcrypt.hash(password, 12),
    role
  });
  return {
    token: tokenFor(user._id),
    user: publicUser(user)
  };
}
export async function login({
  body
}) {
  const user = await User.findOne({
    email: String(body.email || '').toLowerCase().trim()
  }).select('+password');
  if (!user || !user.isActive || !(await bcrypt.compare(body.password || '', user.password))) throw httpError('Invalid email or password.', 401);
  return {
    token: tokenFor(user._id),
    user: publicUser(user)
  };
}
export const me = async ({
  user
}) => ({
  user: publicUser(user)
});
export async function updateProfile({
  body,
  user
}) {
  const common = ['name', 'department', 'semester', 'courses', 'supportPreference', 'goals', 'phone', 'profilePicture', 'preferredMeetingTime', 'academicQualifications', 'awardsAndScholarships', 'publications'];
  const roleFields = user.role === 'faculty' ? ['designation', 'personalWebpage', 'teachingExperience', 'researchInterests', 'expertise', 'coursesTaught', 'supportTopics', 'availability', 'activeCaseLimit'] : ['studentId', 'weakSubjects'];
  [...common, ...roleFields].forEach(field => {
    if (body[field] !== undefined) user[field] = body[field];
  });
  await user.save();
  return {
    user: publicUser(user),
    message: 'Profile updated.'
  };
}
