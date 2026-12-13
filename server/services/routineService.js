import Routine from '../models/Routine.js';
import { httpError } from '../utils/http.js';
import { assertValidId as id } from '../utils/serviceAccess.js';
export const listRoutines = async ({
  query
}) => ({
  routines: await Routine.find({
    ...(query.department ? {
      department: query.department
    } : {}),
    ...(query.semester ? {
      semester: query.semester
    } : {})
  }).populate('faculty', 'name designation').sort({
    day: 1,
    startTime: 1
  })
});
export async function createRoutine({
  body
}) {
  for (const key of ['department', 'semester', 'courseCode', 'courseTitle']) if (!body[key]) throw httpError(`${key} is required.`);
  return {
    routine: await Routine.create(body),
    message: 'Routine created.'
  };
}
export async function updateRoutine({
  params,
  body
}) {
  id(params.id, 'routine');
  const routine = await Routine.findByIdAndUpdate(params.id, body, {
    new: true,
    runValidators: true
  });
  if (!routine) throw httpError('Routine not found.', 404);
  return {
    routine,
    message: 'Routine updated.'
  };
}
export async function deleteRoutine({
  params
}) {
  id(params.id, 'routine');
  if (!(await Routine.findByIdAndDelete(params.id))) throw httpError('Routine not found.', 404);
  return {
    message: 'Routine deleted.'
  };
}
