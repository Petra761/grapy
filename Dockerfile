# Imagen de grapy para Render: la API .NET sirve también el frontend React compilado.
# Contexto de construcción: la raíz del repositorio.
#   docker build -t grapy-api .
#   docker run -p 8080:8080 -e ConnectionStrings__Default=... grapy-api

# 1. Frontend: compila React con pnpm (workspace de la raíz).
FROM node:24-slim AS frontend
WORKDIR /src
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY frontend/package.json frontend/
RUN corepack pnpm install --frozen-lockfile --filter grapy-frontend

COPY frontend/ frontend/
RUN corepack pnpm --filter grapy-frontend build

# 2. Backend: publica la API.
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY backend/Grapy.Api.csproj backend/
RUN dotnet restore backend/Grapy.Api.csproj

COPY backend/ backend/
RUN dotnet publish backend/Grapy.Api.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

# 3. Imagen final: la API con el frontend en wwwroot.
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish ./
COPY --from=frontend /src/frontend/dist ./wwwroot

USER $APP_UID
EXPOSE 8080
# Render indica el puerto en PORT (10000 por defecto). En local se usa el 8080.
ENTRYPOINT ["sh", "-c", "ASPNETCORE_HTTP_PORTS=${PORT:-8080} exec dotnet Grapy.Api.dll"]
