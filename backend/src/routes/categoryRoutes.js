const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');

router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('categories')
      .select('id, name, icon')
      .eq('is_active', true)
      .order('name');
    if (error) throw error;
    res.json({ categories: data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
