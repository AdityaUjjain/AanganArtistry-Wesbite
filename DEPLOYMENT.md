# Production deployment

Set `DATABASE_URL` and either `JWT_ACCESS_SECRET` or `AUTH_SECRET` in the production environment. The authentication secret must contain at least 32 characters. Payment variables are required only for checkout/payment routes.

Run this release sequence against the production database:

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
```

Do not run `prisma migrate dev` in production. On Vercel, use `npm run release:build` as the Build Command. Ensure the database accepts connections from the deployment environment, then check `/api/health`; it returns `200` only when the database is reachable and the current schema is deployed.
