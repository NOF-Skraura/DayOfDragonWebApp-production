#!/bin/bash

# Firebase to SQLite Migration Verification Script
# This script verifies that all Firebase traces have been removed

echo "🔍 Verifying Firebase Removal..."
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Track if any issues found
ISSUES_FOUND=0

# Check 1: Firebase imports in source code
echo "1️⃣  Checking for Firebase imports in source code..."
if grep -r "firebase" src/ 2>/dev/null | grep -v "node_modules" | grep -v ".git"; then
    echo -e "${RED}❌ FAIL: Firebase imports found in source code${NC}"
    ISSUES_FOUND=$((ISSUES_FOUND + 1))
else
    echo -e "${GREEN}✅ PASS: No Firebase imports found${NC}"
fi
echo ""

# Check 2: Firestore imports
echo "2️⃣  Checking for Firestore imports..."
if grep -r "firestore" src/ 2>/dev/null | grep -v "node_modules" | grep -v ".git"; then
    echo -e "${RED}❌ FAIL: Firestore imports found${NC}"
    ISSUES_FOUND=$((ISSUES_FOUND + 1))
else
    echo -e "${GREEN}✅ PASS: No Firestore imports found${NC}"
fi
echo ""

# Check 3: Firebase config file
echo "3️⃣  Checking for Firebase config file..."
if [ -f "src/lib/firebase.ts" ]; then
    echo -e "${RED}❌ FAIL: Firebase config file still exists${NC}"
    ISSUES_FOUND=$((ISSUES_FOUND + 1))
else
    echo -e "${GREEN}✅ PASS: Firebase config file deleted${NC}"
fi
echo ""

# Check 4: Firebase project files
echo "4️⃣  Checking for Firebase project files..."
FIREBASE_FILES=(".firebaserc" "firebase.json")
for file in "${FIREBASE_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${RED}❌ FAIL: $file still exists${NC}"
        ISSUES_FOUND=$((ISSUES_FOUND + 1))
    fi
done
if [ $ISSUES_FOUND -eq 0 ]; then
    echo -e "${GREEN}✅ PASS: All Firebase project files deleted${NC}"
fi
echo ""

# Check 5: Firebase dependency in package.json
echo "5️⃣  Checking package.json for Firebase dependency..."
if grep -q '"firebase"' package.json; then
    echo -e "${RED}❌ FAIL: Firebase dependency still in package.json${NC}"
    ISSUES_FOUND=$((ISSUES_FOUND + 1))
else
    echo -e "${GREEN}✅ PASS: Firebase dependency removed from package.json${NC}"
fi
echo ""

# Check 6: Firebase env variables
echo "6️⃣  Checking .env for Firebase variables..."
if [ -f ".env" ]; then
    if grep -q "FIREBASE" .env; then
        echo -e "${YELLOW}⚠️  WARNING: Firebase env variables still in .env${NC}"
        echo "   (This is okay if they're commented out)"
    else
        echo -e "${GREEN}✅ PASS: No Firebase env variables in .env${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  WARNING: .env file not found${NC}"
fi
echo ""

# Check 7: SQLite database exists
echo "7️⃣  Checking for SQLite database..."
if [ -f "data/dayofdragons.db" ]; then
    echo -e "${GREEN}✅ PASS: SQLite database exists${NC}"
else
    echo -e "${YELLOW}⚠️  WARNING: SQLite database not found${NC}"
    echo "   Run: npm run init-db"
fi
echo ""

# Check 8: Required services exist
echo "8️⃣  Checking for required service files..."
SERVICES=("authService.ts" "dragonService.ts" "nestService.ts" "crystalService.ts" "clanService.ts" "userService.ts" "database.ts")
for service in "${SERVICES[@]}"; do
    if [ ! -f "src/services/$service" ]; then
        echo -e "${RED}❌ FAIL: src/services/$service not found${NC}"
        ISSUES_FOUND=$((ISSUES_FOUND + 1))
    fi
done
if [ $ISSUES_FOUND -eq 0 ]; then
    echo -e "${GREEN}✅ PASS: All required service files exist${NC}"
fi
echo ""

# Check 9: better-sqlite3 dependency
echo "9️⃣  Checking for better-sqlite3 dependency..."
if grep -q '"better-sqlite3"' package.json; then
    echo -e "${GREEN}✅ PASS: better-sqlite3 dependency found${NC}"
else
    echo -e "${RED}❌ FAIL: better-sqlite3 dependency missing${NC}"
    ISSUES_FOUND=$((ISSUES_FOUND + 1))
fi
echo ""

# Check 10: JWT dependencies
echo "🔟 Checking for JWT dependencies..."
MISSING_DEPS=0
if ! grep -q '"jsonwebtoken"' package.json; then
    echo -e "${RED}❌ FAIL: jsonwebtoken dependency missing${NC}"
    MISSING_DEPS=$((MISSING_DEPS + 1))
fi
if ! grep -q '"bcryptjs"' package.json; then
    echo -e "${RED}❌ FAIL: bcryptjs dependency missing${NC}"
    MISSING_DEPS=$((MISSING_DEPS + 1))
fi
if [ $MISSING_DEPS -eq 0 ]; then
    echo -e "${GREEN}✅ PASS: All auth dependencies found${NC}"
else
    ISSUES_FOUND=$((ISSUES_FOUND + MISSING_DEPS))
fi
echo ""

# Final summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $ISSUES_FOUND -eq 0 ]; then
    echo -e "${GREEN}🎉 SUCCESS: Firebase completely removed!${NC}"
    echo -e "${GREEN}✅ All verification checks passed${NC}"
    echo ""
    echo "Next steps:"
    echo "  1. Run: npm install"
    echo "  2. Run: npm run init-db (if database doesn't exist)"
    echo "  3. Run: npm run dev"
    echo "  4. Test the application"
else
    echo -e "${RED}❌ FAILED: $ISSUES_FOUND issue(s) found${NC}"
    echo ""
    echo "Please fix the issues above and run this script again."
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

exit $ISSUES_FOUND