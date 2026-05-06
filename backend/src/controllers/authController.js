const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const { supabaseAdmin } = require('../config/supabase');

const JWT_SECRET = process.env.JWT_SECRET || 'changeme-secret';
const JWT_EXPIRES = '7d';

const registerSchema = Joi.object({
  full_name: Joi.string().min(2).max(80).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(100).required(),
  phone: Joi.string().optional().allow(''),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, full_name: user.full_name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

exports.register = async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    // Check duplicate email
    const { data: existing } = await supabaseAdmin
      .from('app_users')
      .select('id')
      .eq('email', value.email.toLowerCase())
      .single();

    if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });

    const password_hash = await bcrypt.hash(value.password, 10);

    const { data: user, error: insertErr } = await supabaseAdmin
      .from('app_users')
      .insert({
        email: value.email.toLowerCase(),
        password_hash,
        full_name: value.full_name,
        phone: value.phone || null,
        role: 'citizen',
      })
      .select('id, email, full_name, role, phone, created_at')
      .single();

    if (insertErr) throw insertErr;

    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { data: user, error: fetchErr } = await supabaseAdmin
      .from('app_users')
      .select('id, email, full_name, role, phone, password_hash, is_active, created_at')
      .eq('email', value.email.toLowerCase())
      .single();

    if (fetchErr || !user) return res.status(401).json({ error: 'Invalid email or password.' });
    if (!user.is_active) return res.status(403).json({ error: 'Your account has been deactivated.' });

    const valid = await bcrypt.compare(value.password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    const { password_hash, ...safeUser } = user;
    const token = signToken(safeUser);
    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const { data: user, error } = await supabaseAdmin
      .from('app_users')
      .select('id, email, full_name, role, phone, avatar_url, created_at')
      .eq('id', req.user.id)
      .single();

    if (error || !user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};
