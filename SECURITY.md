# Security Policy

## 🔒 Security Best Practices

### Environment Variables

**NEVER** commit the following files:
- `.env`
- `.env.local`
- `.env.production`
- Any file containing API keys or database credentials

### Sensitive Files Already Excluded

The following file types are automatically ignored (see `.gitignore`):
- `*.sql` files (database schemas and migrations)
- Seed scripts with default passwords
- Architecture documentation that reveals security details

### What's Safe to Share

✅ **Safe to commit**:
- Source code (TypeScript/React components)
- `env.example` (template without actual values)
- Public documentation (this file, SETUP.md, README.md)
- Configuration files without secrets

❌ **NEVER commit**:
- Database schema files
- Migration scripts
- RLS policy definitions
- Seed scripts with passwords
- Environment files with actual credentials
- Supabase service role keys
- Any file with real user data

## 🔑 Credential Management

### Supabase Keys

Your Supabase project has three types of keys:

1. **Anon/Public Key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - Used for client-side operations
   - Has limited permissions via RLS
   - Still should not be committed, but less critical

2. **Service Role Key** (`SUPABASE_SERVICE_ROLE_KEY`)
   - ⚠️ **CRITICAL**: Bypasses all RLS policies
   - NEVER share this key publicly
   - NEVER commit this to Git
   - Treat it like a root password

### Default Passwords

If you've used any seed scripts:
- Change ALL default passwords immediately
- Don't use the example passwords in production
- Use strong, unique passwords for each admin

## 🚨 What to Do If Keys Are Exposed

If you accidentally commit credentials:

1. **Immediately** rotate your Supabase keys:
   - Go to Supabase Dashboard → Settings → API
   - Generate new keys
   - Update all deployments with new keys

2. **Remove from Git history**:
   ```bash
   # Don't just delete the file - it's still in history!
   # Use git-filter-repo or BFG Repo-Cleaner
   ```

3. **Reset passwords**:
   - Change all user passwords
   - Invalidate all active sessions

4. **Audit access**:
   - Check Supabase logs for unauthorized access
   - Review all database changes

## 📋 Pre-Push Checklist

Before pushing code to any remote repository:

- [ ] Run `git status` and verify no `.env` files are staged
- [ ] Check no `.sql` files are staged (unless intentionally sharing)
- [ ] Verify no seed scripts with passwords are staged
- [ ] Search for hardcoded credentials: `git grep -i "password\|secret\|key"`
- [ ] Review `.gitignore` is properly configured

## 🔍 Finding Accidental Commits

Search your codebase for potential secrets:

```bash
# Search for potential hardcoded secrets
git grep -i "password"
git grep -i "secret"
git grep -i "apikey"
git grep "supabase.*key"

# Check what's staged
git diff --cached

# Check entire history for sensitive files
git log --all --full-history -- "*.env*"
```

## 📞 Reporting Security Issues

If you discover a security vulnerability:

1. **DO NOT** open a public issue
2. Contact the project maintainer privately
3. Provide details about the vulnerability
4. Allow time for the issue to be fixed before public disclosure

## 🛡️ Additional Security Measures

### Database Security
- RLS (Row Level Security) is enabled on all tables
- Only authenticated admin users can access data
- Service role key bypasses RLS - keep it secret!

### Authentication
- Uses Supabase Auth for secure authentication
- Passwords are hashed and never stored in plain text
- Session tokens are HTTP-only and secure

### File Uploads
- Files are stored in Supabase Storage
- Access controlled via storage policies
- Validate file types and sizes

## ✅ Current Security Status

- ✅ Environment variables properly configured
- ✅ RLS policies enabled on all tables
- ✅ `.gitignore` properly configured
- ✅ No hardcoded credentials in source code
- ✅ Authentication required for all dashboard routes
- ✅ Role-based access control implemented

---

**Remember**: Security is everyone's responsibility. When in doubt, don't commit it!

