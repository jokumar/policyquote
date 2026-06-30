# ---------- Stage 1: build ----------
# Compile TypeScript to JavaScript in a full build image, so the final
# runtime image doesn't need the TypeScript toolchain or dev dependencies.
FROM node:22-slim AS build

WORKDIR /app

# Copy manifests first so Docker can cache the dependency layer when only
# source code (not dependencies) changes.
COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build


# ---------- Stage 2: runtime ----------
# A lean image containing only production dependencies and compiled output.
FROM node:22-slim AS runtime

ENV NODE_ENV=production
WORKDIR /app

# Install only production dependencies (no TypeScript, Jest, etc.).
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy the compiled JS from the build stage.
COPY --from=build /app/dist ./dist

# Run as a non-root user. The official node image ships a non-root `node`
# user (uid 1000); using it limits the blast radius if the process is
# compromised — a baseline container-security best practice and a common
# requirement for ECS/Fargate task definitions.
USER node

EXPOSE 3000

# Container-level health check hitting the /health endpoint. On Fargate you
# would typically also configure an ALB/target-group health check, but an
# image-level HEALTHCHECK is useful for local Docker and as documentation of
# the intended probe.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/server.js"]
