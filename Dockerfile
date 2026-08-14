# 1. Base image
FROM node:20.20.2-alpine AS base
WORKDIR /usr/src/app

# 2. Dependencies
FROM base AS deps
COPY package*.json ./
RUN npm ci

# 3. Build application
FROM base AS build
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY . .

# Copiamos la carpeta prisma para tener el schema disponible
COPY prisma ./prisma

ENV DATABASE_URL="mysql://dummy:dummy@localhost:3306/dummy"
RUN npx prisma generate
RUN npm run build

# 4. Production stage
FROM base AS final
ENV NODE_ENV production
USER node

COPY package*.json ./
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/dist ./dist
COPY --from=build /usr/src/app/node_modules/.prisma ./node_modules/.prisma

# Copiamos la carpeta prisma a la imagen final para poder correr 'migrate deploy'
COPY --from=build /usr/src/app/prisma ./prisma

EXPOSE 3000
CMD ["npm", "run", "start:prod"]