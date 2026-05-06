const { supabaseAdmin } = require('../config/supabase');

exports.getAllUsers = async (req, res, next) => {
  try {
    const { data: users, error } = await supabaseAdmin
      .from('app_users')
      .select('id, email, full_name, role, phone, is_active, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

exports.updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const validRoles = ['citizen', 'staff', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role.' });
    }

    // Prevent self-demotion
    if (id === req.user.id) {
      return res.status(400).json({ error: 'You cannot change your own role.' });
    }

    const { data: user, error } = await supabaseAdmin
      .from('app_users')
      .update({ role })
      .eq('id', id)
      .select('id, email, full_name, role, is_active')
      .single();

    if (error) throw error;
    res.json({ user, message: 'Role updated.' });
  } catch (err) {
    next(err);
  }
};

exports.toggleUserActive = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return res.status(400).json({ error: 'You cannot deactivate your own account.' });
    }

    const { data: current } = await supabaseAdmin
      .from('app_users').select('is_active').eq('id', id).single();

    const { data: user, error } = await supabaseAdmin
      .from('app_users')
      .update({ is_active: !current.is_active })
      .eq('id', id)
      .select('id, email, full_name, role, is_active')
      .single();

    if (error) throw error;
    res.json({ user, message: `User ${user.is_active ? 'activated' : 'deactivated'}.` });
  } catch (err) {
    next(err);
  }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    const [issuesRes, usersRes, categoriesRes] = await Promise.all([
      supabaseAdmin.from('issues').select('status, priority, created_at, category_id, categories(name)'),
      supabaseAdmin.from('app_users').select('id, role, created_at'),
      supabaseAdmin.from('categories').select('id, name'),
    ]);

    const issues = issuesRes.data || [];
    const users = usersRes.data || [];

    const byStatus = {};
    const byPriority = {};
    const byCategory = {};

    issues.forEach(i => {
      byStatus[i.status] = (byStatus[i.status] || 0) + 1;
      byPriority[i.priority] = (byPriority[i.priority] || 0) + 1;
      const catName = i.categories?.name || 'Unknown';
      byCategory[catName] = (byCategory[catName] || 0) + 1;
    });

    res.json({
      totals: {
        issues: issues.length,
        users: users.length,
        resolved: (byStatus['Resolved'] || 0) + (byStatus['Closed'] || 0),
        pending: issues.length - ((byStatus['Resolved'] || 0) + (byStatus['Closed'] || 0)),
      },
      byStatus,
      byPriority,
      byCategory,
    });
  } catch (err) {
    next(err);
  }
};
