# Imagem da API BaitaQuadra para o Render (ou qualquer host com Docker).
# Build a partir da pasta backend:  docker build -t baitaquadra-api backend

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY BaitaQuadra.Api/BaitaQuadra.Api.csproj BaitaQuadra.Api/
RUN dotnet restore BaitaQuadra.Api/BaitaQuadra.Api.csproj
COPY BaitaQuadra.Api/ BaitaQuadra.Api/
RUN dotnet publish BaitaQuadra.Api/BaitaQuadra.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
# Horários das reservas são locais (sem fuso): o servidor precisa rodar no horário de Brasília
RUN apt-get update \
    && apt-get install -y --no-install-recommends tzdata \
    && rm -rf /var/lib/apt/lists/*
ENV TZ=America/Sao_Paulo \
    ASPNETCORE_ENVIRONMENT=Production
WORKDIR /app
COPY --from=build /app .
# O Render informa a porta na variável PORT
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "ASPNETCORE_URLS=http://+:${PORT:-8080} exec dotnet BaitaQuadra.Api.dll"]
