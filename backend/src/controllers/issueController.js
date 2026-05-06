const { supabaseAdmin } = require('../config/supabase');
const { findDuplicate, calculatePriorityScore } = require('../services/duplicateDetection');
const Joi = require('joi');
const path = require('path');

const issueSchema = Joi.object({
  title: Joi.string().min(5).max(100).required(),
  description: Joi.string().min(10).max(1000).required(),
  category_id: Joi.string().uuid().required(),
  lat: Joi.number().min(-90).max(90).required(),
  lng: Joi.number().min(-180).max(180).required(),
  address: Joi.string().optional().allow(''),
  priority: Joi.string().valid('Low', 'Medium', 'High', 'Critical').default('Low'),
});

exports.getAllIssues = async (req, res, next) => {
  try {
    const { data: issues, error } = await supabaseAdmin
      .from('issues')
      .select('*, categories(name, icon), user_profiles:app_users(full_name, email)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ issues });
  } catch (err) {
    next(err);
  }
};

exports.getMyIssues = async (req, res, next) => {
  try {
    const { data: issues, error } = await supabaseAdmin
      .from('issues')
      .select('*, categories(name, icon)')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ issues });
  } catch (err) {
    next(err);
  }
};

exports.createIssue = async (req, res, next) => {
  try {
    // Parse lat/lng from form-data (they come as strings when multipart)
    const body = {
      ...req.body,
      lat: parseFloat(req.body.lat),
      lng: parseFloat(req.body.lng),
    };

    const { error, value } = issueSchema.validate(body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    // Handle uploaded image
    let media_url = null;
    if (req.file) {
      media_url = `/uploads/${req.file.filename}`;
    }

    // Duplicate detection
    const { data: recentIssues } = await supabaseAdmin
      .from('issues')
      .select('lat, lng, title, description, status')
      .in('status', ['Submitted', 'Verified', 'Assigned', 'In Progress'])
      .order('created_at', { ascending: false })
      .limit(100);

    let flaggedTitle = value.title;
    if (recentIssues?.length > 0) {
      const dup = findDuplicate(value, recentIssues);
      if (dup) flaggedTitle = `[POSSIBLE DUPLICATE] ${value.title}`;
    }

    const priorityScore = calculatePriorityScore(value);

    const { data: newIssue, error: insertError } = await supabaseAdmin
      .from('issues')
      .insert({
        ...value,
        title: flaggedTitle,
        user_id: req.user.id,
        media_url,
        priority_score: priorityScore,
      })
      .select('*, categories(name, icon)')
      .single();

    if (insertError) throw insertError;

    res.status(201).json({ issue: newIssue, message: 'Report submitted successfully.' });
  } catch (err) {
    next(err);
  }
};

exports.updateIssueStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    // Fetch current for audit log
    const { data: current } = await supabaseAdmin
      .from('issues').select('status').eq('id', id).single();

    const { data: updated, error } = await supabaseAdmin
      .from('issues')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*, categories(name, icon)')
      .single();

    if (error) throw error;

    // Audit log
    await supabaseAdmin.from('audit_logs').insert({
      issue_id: id,
      actor_id: req.user.id,
      action: 'status_change',
      old_status: current?.status,
      new_status: status,
    });

    res.json({ issue: updated, message: 'Status updated.' });
  } catch (err) {
    next(err);
  }
};

exports.upvoteIssue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { data: existingVote } = await supabaseAdmin
      .from('votes')
      .select('id')
      .eq('issue_id', id)
      .eq('user_id', userId)
      .single();

    if (existingVote) {
      return res.status(400).json({ error: 'You have already upvoted this issue.' });
    }

    await supabaseAdmin.from('votes').insert({ issue_id: id, user_id: userId });

    const { data: issue } = await supabaseAdmin
      .from('issues').select('upvotes_count').eq('id', id).single();

    const newCount = (issue.upvotes_count || 0) + 1;
    await supabaseAdmin.from('issues').update({ upvotes_count: newCount }).eq('id', id);

    res.json({ message: 'Upvoted successfully.', upvotes_count: newCount });
  } catch (err) {
    next(err);
  }
};

exports.deleteIssue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin.from('issues').delete().eq('id', id);
    if (error) throw error;
    res.json({ message: 'Issue deleted.' });
  } catch (err) {
    next(err);
  }
};
