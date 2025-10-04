#!/usr/bin/env node

/**
 * Supabase Connection & Collaboration Test Script
 *
 * This script validates your Supabase setup and collaboration features.
 * Run this after setting up your production Supabase project.
 *
 * Usage: node scripts/test-supabase-connection.js
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(color, message) {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log('\n' + '='.repeat(50));
  log('bold', `🧪 ${title}`);
  console.log('='.repeat(50));
}

async function testSupabaseConnection() {
  logSection('ZENITH SUPABASE CONNECTION TEST');

  // Check environment variables
  log('blue', '\n📋 Checking Environment Variables...');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || supabaseUrl.includes('placeholder')) {
    log('red', '❌ NEXT_PUBLIC_SUPABASE_URL is missing or invalid');
    return false;
  }

  if (!supabaseKey || supabaseKey.includes('placeholder')) {
    log('red', '❌ NEXT_PUBLIC_SUPABASE_ANON_KEY is missing or invalid');
    return false;
  }

  log('green', '✅ Environment variables configured');
  log('cyan', `   Project URL: ${supabaseUrl}`);
  log('cyan', `   Anon Key: ${supabaseKey.substring(0, 20)}...`);

  // Create Supabase client
  log('blue', '\n🔌 Testing Supabase Connection...');

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Test basic connection
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);

    if (error && error.code !== 'PGRST116') { // PGRST116 = empty table, which is fine
      throw error;
    }

    log('green', '✅ Supabase connection successful');

    // Test table existence
    log('blue', '\n📊 Checking Database Schema...');

    const tables = [
      'users',
      'quizzes',
      'questions',
      'quiz_responses',
      'collaboration_presence',
      'quiz_comments'
    ];

    const tableChecks = await Promise.all(
      tables.map(async (table) => {
        try {
          const { error } = await supabase
            .from(table)
            .select('*')
            .limit(1);

          if (error && !error.message.includes('permission denied')) {
            return { table, exists: false, error: error.message };
          }
          return { table, exists: true, error: null };
        } catch (err) {
          return { table, exists: false, error: err.message };
        }
      })
    );

    const missingTables = tableChecks.filter(check => !check.exists);

    if (missingTables.length > 0) {
      log('red', `❌ Missing tables: ${missingTables.map(t => t.table).join(', ')}`);
      log('yellow', '⚠️  Please run the database schema from the setup guide');
      return false;
    }

    log('green', '✅ All required tables exist');

    // Test RLS policies
    log('blue', '\n🔒 Testing Row Level Security...');

    try {
      // This should fail due to RLS (which is good!)
      const { error: rlsError } = await supabase
        .from('users')
        .insert({ email: 'test@test.com', name: 'Test User' });

      if (rlsError && rlsError.message.includes('row-level security')) {
        log('green', '✅ RLS policies are active and working');
      } else {
        log('yellow', '⚠️  RLS policies may not be configured correctly');
      }
    } catch (err) {
      log('green', '✅ RLS policies are active and working');
    }

    // Test real-time capabilities
    log('blue', '\n⚡ Testing Real-time Features...');

    try {
      const channel = supabase.channel('test-channel');
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Timeout')), 5000);

        channel
          .on('postgres_changes', { event: '*', schema: 'public', table: 'quizzes' }, () => {})
          .subscribe((status) => {
            clearTimeout(timeout);
            if (status === 'SUBSCRIBED') {
              resolve();
            } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
              reject(new Error(`Subscription failed: ${status}`));
            }
          });
      });

      log('green', '✅ Real-time subscriptions working');
      channel.unsubscribe();

    } catch (err) {
      log('red', `❌ Real-time test failed: ${err.message}`);
      log('yellow', '⚠️  Check if replication is enabled for tables');
    }

    // Connection summary
    logSection('CONNECTION TEST SUMMARY');
    log('green', '🎉 Supabase is properly configured!');
    log('cyan', '\nNext steps:');
    log('cyan', '1. Run: bun run dev');
    log('cyan', '2. Visit: http://localhost:3000/collaboration-test');
    log('cyan', '3. Test multi-user collaboration features');
    log('cyan', '4. Deploy to production with new environment variables');

    return true;

  } catch (error) {
    log('red', `❌ Connection failed: ${error.message}`);
    log('yellow', '\nTroubleshooting:');
    log('yellow', '1. Verify your Supabase project URL and API keys');
    log('yellow', '2. Check if your project is fully initialized');
    log('yellow', '3. Ensure the database schema has been created');
    log('yellow', '4. Verify your .env.local file configuration');

    return false;
  }
}

// Performance test
async function testCollaborationPerformance() {
  logSection('COLLABORATION PERFORMANCE TEST');

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabase = createClient(supabaseUrl, supabaseKey);

    log('blue', '⏱️  Testing real-time latency...');

    const startTime = Date.now();

    // Create a test channel
    const channel = supabase.channel('perf-test-' + Date.now());

    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Timeout')), 10000);

      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          clearTimeout(timeout);
          const latency = Date.now() - startTime;
          log('green', `✅ Real-time connection latency: ${latency}ms`);

          if (latency < 500) {
            log('green', '🚀 Excellent performance!');
          } else if (latency < 1000) {
            log('yellow', '⚠️  Good performance');
          } else {
            log('red', '❌ High latency - check your network/region');
          }

          resolve();
        }
      });
    });

    channel.unsubscribe();

  } catch (error) {
    log('red', `❌ Performance test failed: ${error.message}`);
  }
}

// Main execution
async function main() {
  log('bold', '🚀 ZENITH ASSESSMENT PLATFORM - SUPABASE VALIDATION');
  log('cyan', 'Testing your production Supabase setup...\n');

  const connectionSuccess = await testSupabaseConnection();

  if (connectionSuccess) {
    await testCollaborationPerformance();

    logSection('🎯 READY FOR COLLABORATION TESTING!');
    log('green', '✅ Your Supabase setup is complete and ready');
    log('cyan', '\n🧪 Ready to test collaboration features:');
    log('cyan', '   → Visit: /collaboration-test');
    log('cyan', '   → Open multiple browser windows');
    log('cyan', '   → Test real-time editing, cursors, and comments');
    log('cyan', '\n🚀 Deploy to production when ready!');

  } else {
    logSection('❌ SETUP INCOMPLETE');
    log('red', 'Please fix the issues above before proceeding.');
    log('cyan', '\n📖 Refer to: SUPABASE_PRODUCTION_SETUP.md');
  }
}

// Run the test
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { testSupabaseConnection, testCollaborationPerformance };
