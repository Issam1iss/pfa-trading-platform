#!/bin/bash

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}════════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}     TEST COMPLET - BACKTEST AVEC CURRENCYARCHIVE${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════════════════${NC}"
echo ""

# 1. Démarrer CurrencyArchiveAPI
echo -e "${YELLOW}[1/3] Démarrage de CurrencyArchiveAPI...${NC}"
docker start currencyapi 2>/dev/null || docker run -d --name currencyapi -p 8080:8080 mzeshawn/currencyarchiveapi:latest
sleep 3
echo -e "${GREEN}✅ CurrencyArchiveAPI démarré${NC}"

# 2. Tester l'API
echo -e "${YELLOW}[2/3] Test de l'API...${NC}"
if curl -s http://localhost:8080/api/v1/status > /dev/null; then
    echo -e "${GREEN}✅ API opérationnelle${NC}"
else
    echo -e "${RED}❌ API non accessible${NC}"
    exit 1
fi

# 3. Lancer Spring Boot
echo -e "${YELLOW}[3/3] Lancement de Spring Boot...${NC}"
echo -e "   ${BLUE}./mvnw spring-boot:run -DskipTests${NC}"
echo ""
echo -e "${GREEN}✅ Prêt ! Lancez maintenant votre frontend:${NC}"
echo -e "   cd ../pfa-frontend && npm run dev"
echo ""

# Optionnel : Lancer Spring Boot automatiquement
read -p "Voulez-vous lancer Spring Boot maintenant ? (o/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[OoYy]$ ]]; then
    cd /home/rfissa/Documents/projet-devops/PFA/pfa-backend
    ./mvnw spring-boot:run -DskipTests
fi
