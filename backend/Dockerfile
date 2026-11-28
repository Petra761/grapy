# Imagen de la API. Contexto de construcción: la carpeta backend/
#   docker build -t grapy-api backend
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Grapy.Api.csproj ./
RUN dotnet restore Grapy.Api.csproj

COPY . ./
RUN dotnet publish Grapy.Api.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish ./

USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Grapy.Api.dll"]
