import SupportCase from '../models/SupportCase.js';
import { caseFilterFor } from '../utils/http.js';
export async function progress({
  user
}) {
  const cases = await SupportCase.find(caseFilterFor(user)).populate('student', 'name').populate('faculty', 'name');
  const tasks = cases.flatMap(item => item.tasks.map(task => ({
    ...task.toObject(),
    caseCode: item.caseCode,
    course: item.course
  })));
  const completedTasks = tasks.filter(task => task.status === 'Completed').length;
  const overdueTasks = tasks.filter(task => task.status !== 'Completed' && task.dueDate && new Date(task.dueDate) < new Date()).length;
  const topics = {};
  cases.forEach(item => (item.topic || '').split(',').map(x => x.trim()).filter(Boolean).forEach(topic => {
    topics[topic] = (topics[topic] || 0) + 1;
  }));
  const repeatedTopics = Object.entries(topics).filter(([, count]) => count >= 2).map(([topic, count]) => ({
    topic,
    count
  }));
  const alerts = [];
  if (overdueTasks >= 2) alerts.push({
    level: 'warning',
    title: 'Several tasks are overdue',
    detail: 'Review your recovery plan or contact the assigned faculty member.'
  });
  if (repeatedTopics.length) alerts.push({
    level: 'info',
    title: 'Repeated learning topics detected',
    detail: `Review repeated topics: ${repeatedTopics.map(item => item.topic).join(', ')}.`
  });
  return {
    summary: {
      totalCases: cases.length,
      openCases: cases.filter(item => !['Resolved', 'Declined'].includes(item.status)).length,
      completedTasks,
      totalTasks: tasks.length,
      overdueTasks
    },
    tasks,
    repeatedTopics,
    alerts
  };
}
