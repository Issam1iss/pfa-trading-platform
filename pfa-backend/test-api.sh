#!/bin/bash

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}════════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}     TEST CURRENCYARCHIVE API - INTÉGRATION BACKTEST${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════════════════${NC}"
echo ""

# 1. Vérifier Docker
echo -e "${YELLOW}[1/6] Vérification de Docker...${NC}"
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker n'est pas installé${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Docker est installé${NC}"

# 2. Vérifier que le conteneur tourne
echo -e "${YELLOW}[2/6] Vérification du conteneur currencyapi...${NC}"
if docker ps | grep -q currencyapi; then
    echo -e "${GREEN}✅ Conteneur 'currencyapi' actif${NC}"
elif docker ps -a | grep -q currencyapi; then
    echo -e "${YELLOW}⚠️  Conteneur existant mais arrêté, redémarrage...${NC}"
    docker start currencyapi
    sleep 2
else
    echo -e "${YELLOW}⚠️  Conteneur non trouvé, création...${NC}"
    docker run -d --name currencyapi -p 8080:8080 --restart unless-stopped mzeshawn/currencyarchiveapi:latest
    sleep 3
fi

# 3. Tester l'API Status
echo -e "${YELLOW}[3/6] Test de l'API Status...${NC}"
STATUS_RESPONSE=$(curl -s http://localhost:8080/api/v1/status 2>/dev/null)
if [ $? -eq 0 ] && [ ! -z "$STATUS_RESPONSE" ]; then
    echo -e "${GREEN}✅ API accessible${NC}"
    echo -e "   Réponse: $STATUS_RESPONSE"
else
    echo -e "${RED}❌ API non accessible${NC}"
    echo -e "   Vérifiez que le conteneur tourne: docker logs currencyapi"
    exit 1
fi

# 4. Tester le taux EUR/USD actuel
echo -e "${YELLOW}[4/6] Test du taux EUR/USD actuel...${NC}"
LATEST_RESPONSE=$(curl -s "http://localhost:8080/api/v1/latest?base=EUR&symbols=USD")
if [ $? -eq 0 ]; then
    RATE=$(echo $LATEST_RESPONSE | grep -o '"USD":[0-9.]*' | cut -d':' -f2)
    echo -e "${GREEN}✅ Taux EUR/USD actuel: $RATE${NC}"
else
    echo -e "${RED}❌ Impossible de récupérer le taux${NC}"
fi

# 5. Tester les données historiques (10 jours)
echo -e "${YELLOW}[5/6] Test des données historiques (10 jours)...${NC}"
HISTORICAL_RESPONSE=$(curl -s "http://localhost:8080/api/v1/timeseries?start_date=2024-01-01&end_date=2024-01-10&base=EUR&symbols=USD")
if [ $? -eq 0 ]; then
    CANDLE_COUNT=$(echo $HISTORICAL_RESPONSE | grep -o '"rates":{[^}]*}' | grep -o '"2024-[0-9-]*"' | wc -l)
    echo -e "${GREEN}✅ Données historiques: $CANDLE_COUNT bougies chargées${NC}"
else
    echo -e "${RED}❌ Impossible de récupérer les données historiques${NC}"
fi

# 6. Tester l'endpoint Spring Boot
echo -e "${YELLOW}[6/6] Test de l'endpoint Spring Boot...${NC}"
SPRING_STATUS=$(curl -s http://localhost:8081/api/backtest/status 2>/dev/null)
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Endpoint Spring Boot accessible${NC}"
else
    echo -e "${YELLOW}⚠️  Spring Boot n'est pas lancé ou l'endpoint /status n'existe pas${NC}"
    echo -e "   Lancez Spring Boot avec: ./mvnw spring-boot:run -DskipTests"
fi

echo ""
echo -e "${BLUE}════════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}✅ Tests terminés ! L'API CurrencyArchive est prête.${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════════════════${NC}"
echo ""
echo -e "${YELLOW}Commandes utiles :${NC}"
echo -e "  📊 Voir les logs:   ${BLUE}docker logs currencyapi${NC}"
echo -e "  🛑 Arrêter:         ${BLUE}docker stop currencyapi${NC}"
echo -e "  ▶️  Démarrer:        ${BLUE}docker start currencyapi${NC}"
echo -e "  🔄 Redémarrer:      ${BLUE}docker restart currencyapi${NC}"
echo -e "  🗑️  Supprimer:       ${BLUE}docker rm -f currencyapi${NC}"
echo ""
