import ForumPost from '../models/ForumPost.js';
import { httpError } from '../utils/http.js';
import { assertValidId as id, isOwner as owner } from '../utils/serviceAccess.js';
export const listForumPosts = async () => {
  const posts = await ForumPost.find().populate('author', 'name role').populate('comments.user', 'name role').sort({
    pinned: -1,
    createdAt: -1
  });
  return {
    posts: posts.map(post => {
      const item = post.toObject();
      if (item.anonymous) item.author = {
        name: 'Anonymous student',
        role: 'student'
      };
      return item;
    })
  };
};
export async function getForumPost({
  params
}) {
  id(params.id, 'post');
  const post = await ForumPost.findById(params.id).populate('author', 'name role').populate('comments.user', 'name role');
  if (!post) throw httpError('Forum post not found.', 404);
  const item = post.toObject();
  if (item.anonymous) item.author = {
    name: 'Anonymous student',
    role: 'student'
  };
  return {
    post: item
  };
}
export async function createForumPost({
  body,
  user
}) {
  if (!body.title || !body.description) throw httpError('Title and description are required.');
  if (body.category === 'Announcement' && !['faculty', 'admin'].includes(user.role)) throw httpError('Only faculty members can publish announcements.', 403);
  return {
    post: await ForumPost.create({
      ...body,
      anonymous: user.role === 'student' && Boolean(body.anonymous),
      author: user._id
    }),
    message: 'Forum post created.'
  };
}
export async function commentOnForumPost({
  params,
  body,
  user
}) {
  id(params.id, 'post');
  if (!body.content?.trim()) throw httpError('Comment content is required.');
  const post = await ForumPost.findById(params.id);
  if (!post) throw httpError('Forum post not found.', 404);
  post.comments.push({
    user: user._id,
    content: body.content.trim()
  });
  await post.save();
  return {
    post,
    message: 'Comment added.'
  };
}
export async function deleteForumPost({
  params,
  user
}) {
  id(params.id, 'post');
  const post = await ForumPost.findById(params.id);
  if (!post || !owner(post, user, 'author')) throw httpError('Forum post not found.', 404);
  await post.deleteOne();
  return {
    message: 'Forum post deleted.'
  };
}
