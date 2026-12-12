# Deploy to Vercel (2 projects from one GitHub repo)

1. MongoDB Atlas: create a free cluster → Database Access: add a user → Network Access: allow 0.0.0.0/0 → copy the connection string (MONGODB_URI).
2. Cloudinary (free): copy the "API Environment variable" value (CLOUDINARY_URL) from the dashboard.
3. Push this folder to GitHub.
4. Vercel → Add New Project → import repo → Root Directory = `server` → add env vars:
   MONGODB_URI, JWT_SECRET, CLOUDINARY_URL, CLIENT_URL (fill after step 5) → Deploy. Note the URL.
5. Vercel → Add New Project → same repo → Root Directory = `client` (Framework: Vite) → env var
   VITE_API_URL = <server URL from step 4, no trailing slash> → Deploy.
6. Back in the server project: set CLIENT_URL = <client URL> → Deployments → Redeploy.
7. Seed once from your computer: in server/.env put the Atlas MONGODB_URI, then `npm run seed`.
