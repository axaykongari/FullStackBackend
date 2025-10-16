# Fullstack Practical - Express Backend (Boilerplate)

This is a ready-to-run Express.js backend for the Fullstack practical test requirements.
It includes:
- JWT authentication (register/login)
- Profile image upload + Sharp resize (200x200)
- Task management with single file upload per task
- Email notifications via Nodemailer (Gmail SMTP)
- CSV export endpoint
- Socket.io real-time broadcast on task changes
- node-cron scheduled daily reminders (8:00 server time)
- Swagger basic docs (/api-docs)

## Quick start
1. Copy `.env.example` to `.env` and fill values.
2. `npm install`
3. `npm run dev`
4. Frontend can run at http://localhost:3000 and use API at http://localhost:5000/api

## Notes
- Uploads are stored in `/uploads/{userId}/...` as requested.
- Multer temporary files use `/tmp/` then moved into uploads.
