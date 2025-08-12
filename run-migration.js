import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read environment variables
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

// Create Supabase client with service role (for admin operations)
const supabase = createClient(supabaseUrl, supabaseKey);

// Read the migration file
const migrationPath = path.join(__dirname, 'supabase', 'migrations', '20250808062602_quiet_breeze.sql');
const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

// Split the SQL into individual statements
const statements = migrationSQL
  .split(';')
  .map(stmt => stmt.trim())
  .filter(stmt => stmt.length > 0 && !stmt.startsWith('/*') && !stmt.startsWith('--'));

console.log('Running migration...');

// Execute each statement
for (const statement of statements) {
  if (statement.trim()) {
    try {
      console.log('Executing:', statement.substring(0, 50) + '...');
      const { error } = await supabase.rpc('exec_sql', { sql: statement });
      if (error) {
        console.error('Error executing statement:', error);
        console.error('Statement:', statement);
      } else {
        console.log('✓ Statement executed successfully');
      }
    } catch (err) {
      console.error('Error:', err);
      console.error('Statement:', statement);
    }
  }
}

console.log('Migration completed!');