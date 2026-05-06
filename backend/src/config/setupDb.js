const { supabaseAdmin } = require('./supabase');

async function seedAdmin() {
  const bcrypt = require('bcryptjs');
  try {
    const { data: existing } = await supabaseAdmin
      .from('app_users').select('id').eq('email', 'admin@smartcity.com').single();
    if (!existing) {
      const hash = await bcrypt.hash('Admin@123', 10);
      await supabaseAdmin.from('app_users').insert({
        email: 'admin@smartcity.com',
        password_hash: hash,
        full_name: 'System Administrator',
        role: 'admin',
      });
      console.log('Admin account created: admin@smartcity.com / Admin@123');
    }
  } catch (e) {
    // table may not exist yet
  }
}

async function setupDb() {
  console.log('Checking database...');
  const { error } = await supabaseAdmin.from('app_users').select('id').limit(1);
  if (!error) {
    console.log('Database OK.');
    await seedAdmin();
    return;
  }
  console.log('\n========================================');
  console.log('ACTION REQUIRED: Run setup.sql in Supabase');
  console.log('Go to: https://supabase.com/dashboard/project/_/sql/new');
  console.log('Paste the contents of: SMARTCITY/supabase/setup.sql');
  console.log('========================================\n');
}

module.exports = { setupDb };
