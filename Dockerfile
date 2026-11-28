# Imagen de grapy para Render. Contexto de construcción: la raíz del repositorio.
#   docker build -t grapy-api .
#   docker run -p 8080:8080 -e ConnectionStrings__Default=... grapy-api

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY backend/Grapy.Api.csproj backend/
RUN dotnet restore backend/Grapy.Api.csproj

COPY backend/ backend/
RUN dotnet publish backend/Grapy.Api.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

# Pendiente: cuando exista frontend/, una etapa compila React y su salida se copia a wwwroot.

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish ./

USER $APP_UID
EXPOSE 8080
# Render indica el puerto en PORT (10000 por defecto). En local se usa el 8080.
ENTRYPOINT ["sh", "-c", "ASPNETCORE_HTTP_PORTS=${PORT:-8080} exec dotnet Grapy.Api.dll"]
