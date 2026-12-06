FROM node:22-alpine
WORKDIR /app
RUN npm install -g pnpm@11
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile
COPY src ./src
ENV PORT=4000
EXPOSE 4000
USER node
CMD ["node", "src/server.js"]
