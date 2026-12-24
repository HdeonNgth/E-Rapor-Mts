import { createClient } from '@supabase/supabase-js';
import { MASTER_STUDENTS } from '../src/data/students.js';

const supabaseUrl = 'https://fkxkjoittpgtfbvwvzqb.supabase.co';
const supabaseKey = 'sb_publishable_HR9IwrAtrgLiNoO-a3zQmQ_gslO5414';
const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log(`Seeding ${MASTER_STUDENTS.length} students into Supabase E-Rapot...`);
  const chunkSize = 100;
  for (let i = 0; i < MASTER_STUDENTS.length; i += chunkSize) {
    const chunk = MASTER_STUDENTS.slice(i, i + chunkSize);
    const { error } = await supabase.from('students').upsert(chunk, { onConflict: 'id' });
    if (error) {
      console.error('Error seeding chunk:', error);
      process.exit(1);
    }
    console.log(`Upserted ${Math.min(i + chunkSize, MASTER_STUDENTS.length)} / ${MASTER_STUDENTS.length}`);
  }

  const { count, error: countErr } = await supabase
    .from('students')
    .select('*', { count: 'exact', head: true });
  if (countErr) {
    console.error('Error verifying count:', countErr);
    process.exit(1);
  }
  console.log(`Verified total students in Supabase E-Rapot: ${count}`);
}

seed();
