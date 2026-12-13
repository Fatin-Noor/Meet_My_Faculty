import Announcement from '../models/Announcement.js';
import { httpError } from '../utils/http.js';
import { assertValidId as id, isOwner as owner } from '../utils/serviceAccess.js';
export const listAnnouncements = async () => ({
  announcements: await Announcement.find().populate('author', 'name role').sort({
    createdAt: -1
  })
});
export async function createAnnouncement({
  body,
  user
}) {
  if (!body.title || !body.description) throw httpError('Title and description are required.');
  return {
    announcement: await Announcement.create({
      ...body,
      author: user._id
    }),
    message: 'Announcement published.'
  };
}
export async function deleteAnnouncement({
  params,
  user
}) {
  id(params.id, 'announcement');
  const item = await Announcement.findById(params.id);
  if (!item || !owner(item, user, 'author')) throw httpError('Announcement not found.', 404);
  await item.deleteOne();
  return {
    message: 'Announcement deleted.'
  };
}
