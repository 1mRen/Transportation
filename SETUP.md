# Transportation Management System - Setup Guide

## 🚀 Quick Start

This is a Next.js-based Transportation Management System with Supabase backend.

### Prerequisites

- Node.js 18+ and npm
- A Supabase account and project
- Git

### Installation Steps

#### 1. Clone and Install Dependencies

```bash
npm install
```

#### 2. Environment Configuration

Create a `.env.local` file in the root directory:

```bash
cp env.example .env.local
```

Then fill in your Supabase credentials:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key (keep this secret!)

**⚠️ NEVER commit `.env.local` or any file containing these keys!**

#### 3. Database Setup

You'll need to set up your Supabase database schema. Contact the project maintainer for:
- Database schema SQL file
- RLS (Row Level Security) policies
- Storage bucket configuration

Or if you're the original developer, use your backed-up SQL files.

#### 4. Create Initial Admin User

After setting up the database, create your first admin user through the Supabase Dashboard:

1. Go to Authentication > Users
2. Add a new user manually
3. In SQL Editor, run:
   ```sql
   INSERT INTO admin_users (id, email, name, role)
   VALUES ('your-user-uuid-from-auth', 'your-email', 'Your Name', 'supervisor');
   ```

#### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## 📁 Project Structure

```
├── app/
│   ├── (auth)/          # Authentication pages
│   ├── (dashboard)/     # Main dashboard pages
│   ├── actions/         # Server actions for data operations
│   └── api/            # API routes
├── components/
│   ├── forms/          # Form components
│   └── ui/             # Reusable UI components
├── lib/
│   ├── supabase/       # Supabase client configurations
│   └── types.ts        # TypeScript type definitions
└── public/             # Static assets
```

## 🔐 Security Notes

- **Never commit** `.env` or `.env.local` files
- **Never commit** database schema or migration files to public repositories
- **Never commit** seed scripts containing default passwords
- Change all default passwords immediately after setup
- Use strong passwords for all admin accounts
- Keep your `SUPABASE_SERVICE_ROLE_KEY` absolutely secret

## 🌐 Deployment

### Vercel (Recommended)

1. Push your code to GitHub (ensure `.gitignore` is properly set)
2. Import your repository in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms

Ensure you set the following environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## 📚 Features

- **Dashboard**: Real-time overview with KPIs and calendar
- **Vehicle Management**: Track vehicles, maintenance status, and documents
- **Driver Management**: Manage drivers, licenses, and availability
- **Reservations**: Schedule and manage transportation requests
- **Inventory**: Track supplies and maintenance items
- **User Management**: Role-based access control (Admin/Supervisor)

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## 📝 License

See LICENSE file for details.

## 🆘 Support

For issues or questions, contact the project maintainer.

---

**⚠️ Important**: This is a private project. Do not share database credentials or environment files publicly.

