const fs = require('fs');
const path = require('path');

/**
 * Syncs Prisma datasource provider in schema.prisma based on DATABASE_URL protocol
 * so both local MySQL and cloud PostgreSQL/Supabase deployments build cleanly.
 */
function syncPrismaProvider() {
  const dbUrl = process.env.DATABASE_URL || '';
  if (!dbUrl) {
    return;
  }

  const targetProvider = /^postgres(ql)?:\/\//i.test(dbUrl)
    ? 'postgresql'
    : /^mysql:\/\//i.test(dbUrl)
      ? 'mysql'
      : null;

  if (!targetProvider) {
    return;
  }

  const schemaPath = path.resolve(__dirname, '../prisma/schema.prisma');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  const updated = schema.replace(
    /(datasource\s+db\s*\{[\s\S]*?provider\s*=\s*")([^"]+)(")/,
    `$1${targetProvider}$3`
  );

  if (updated !== schema) {
    fs.writeFileSync(schemaPath, updated, 'utf8');
    console.log(`[prepare-prisma] Updated Prisma datasource provider to "${targetProvider}"`);
  }
}

syncPrismaProvider();
