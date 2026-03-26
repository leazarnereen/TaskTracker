const Task = require('../models/Task');

// @route   GET /api/analytics
const getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    const [statusStats, priorityStats, dueDateStats, recentActivity] = await Promise.all([
      // Status breakdown
      Task.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),

      // Priority breakdown
      Task.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),

      // Overdue tasks
      Task.countDocuments({
        user: userId,
        dueDate: { $lt: new Date() },
        status: { $ne: 'done' }
      }),

      // Tasks created in last 7 days grouped by day
      Task.aggregate([
        {
          $match: {
            user: userId,
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            created: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] }
            }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    // Build status map
    const statusMap = { todo: 0, inprogress: 0, done: 0 };
    statusStats.forEach(s => { statusMap[s._id] = s.count; });

    const total = statusMap.todo + statusMap.inprogress + statusMap.done;
    const completed = statusMap.done;
    const pending = statusMap.todo + statusMap.inprogress;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Build priority map
    const priorityMap = { low: 0, medium: 0, high: 0 };
    priorityStats.forEach(p => { priorityMap[p._id] = p.count; });

    res.json({
      success: true,
      analytics: {
        overview: {
          total,
          completed,
          pending,
          inProgress: statusMap.inprogress,
          todo: statusMap.todo,
          completionRate,
          overdue: dueDateStats
        },
        byStatus: [
          { label: 'To Do', value: statusMap.todo, color: '#6366f1' },
          { label: 'In Progress', value: statusMap.inprogress, color: '#f59e0b' },
          { label: 'Done', value: statusMap.done, color: '#10b981' }
        ],
        byPriority: [
          { label: 'Low', value: priorityMap.low, color: '#10b981' },
          { label: 'Medium', value: priorityMap.medium, color: '#f59e0b' },
          { label: 'High', value: priorityMap.high, color: '#ef4444' }
        ],
        recentActivity
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAnalytics };
