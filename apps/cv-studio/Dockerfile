# Build from the repository root:  docker build -f apps/cv-studio/Dockerfile .
FROM node:22-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json turbo.json ./
COPY apps/cv-studio/package.json apps/cv-studio/
COPY packages packages
RUN npm ci --workspace cv-studio --include-workspace-root
COPY apps/cv-studio apps/cv-studio
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build -w cv-studio

FROM node:22-alpine
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /repo/apps/cv-studio/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/cv-studio/.next/static ./apps/cv-studio/.next/static
# Migration runner and its dependencies (neither has transitive deps).
COPY --from=build --chown=node:node /repo/apps/cv-studio/migrate.mjs ./apps/cv-studio/
COPY --from=build --chown=node:node /repo/apps/cv-studio/drizzle ./apps/cv-studio/drizzle
COPY --from=build --chown=node:node /repo/node_modules/postgres ./node_modules/postgres
COPY --from=build --chown=node:node /repo/node_modules/drizzle-orm ./node_modules/drizzle-orm
USER node
WORKDIR /app/apps/cv-studio
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -q -O /dev/null --spider http://127.0.0.1:3000/healthz || exit 1
# Apply pending migrations, then start the server.
CMD ["sh", "-c", "node migrate.mjs && exec node server.js"]
