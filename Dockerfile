# Этап 1. Сборка React
FROM node:22-alpine AS frontend-build

WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build


# Этап 2. Сборка ASP.NET Core
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS backend-build

WORKDIR /src

COPY NutriPlan/NutriPlan.csproj NutriPlan/
RUN dotnet restore NutriPlan/NutriPlan.csproj

COPY NutriPlan/ NutriPlan/

RUN rm -rf NutriPlan/wwwroot
COPY --from=frontend-build /frontend/dist/ NutriPlan/wwwroot/

RUN dotnet publish NutriPlan/NutriPlan.csproj \
    -c Release \
    -o /app/publish \
    --no-restore


# Этап 3. Запуск приложения
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime

WORKDIR /app

COPY --from=backend-build /app/publish/ ./

ENV ASPNETCORE_URLS=http://+:8080

EXPOSE 8080

ENTRYPOINT ["dotnet", "NutriPlan.dll"]