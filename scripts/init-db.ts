#!/usr/bin/env node
/**
 * Database initialization script
 * Creates and updates tables. Never inserts content: it is safe to re-run on a live site
 */

import { initDatabase, checkConnection, pool } from '../server/database/db'

async function main() {
  console.log('🔄 Starting database initialization...\n')

  try {
    // Check connection first
    console.log('📡 Testing database connection...')
    const isConnected = await checkConnection()
    
    if (!isConnected) {
      console.error('\n❌ Cannot connect to database.')
      console.error('Please check your .env file and ensure PostgreSQL is running.')
      console.error('See DATABASE_SETUP.md for setup instructions.\n')
      process.exit(1)
    }

    console.log('✅ Database connection successful\n')

    // Initialize tables
    console.log('📋 Creating database tables...')
    await initDatabase()
    console.log('✅ Tables created successfully\n')

    console.log('✅ Database initialization complete!\n')
    
  } catch (error: any) {
    console.error('\n❌ Database initialization failed:', error.message)
    console.error('\nFull error:', error)
    process.exit(1)
  } finally {
    // Close the pool
    await pool.end()
    process.exit(0)
  }
}

// Run the script
main()
