#!/bin/bash
# Pre-commit validation for Node.js 17+ compatibility fix
# Run this before committing changes

echo "🔍 Validating Node.js 17+ Compatibility Fix..."
echo ""

ERRORS=0

# Check 1: Verify package.json exists and is valid
echo -n "✓ Checking package.json... "
if node -e "require('./package.json')" 2>/dev/null; then
    echo "OK"
else
    echo "❌ FAILED - Invalid JSON"
    ERRORS=$((ERRORS + 1))
fi

# Check 2: Verify build scripts exist
echo -n "✓ Checking build:production script... "
if grep -q "build:production" package.json; then
    echo "OK"
else
    echo "❌ FAILED - Script not found"
    ERRORS=$((ERRORS + 1))
fi

# Check 3: Verify patch script exists
echo -n "✓ Checking scripts/patch-ng-cli.js... "
if [ -f "scripts/patch-ng-cli.js" ]; then
    echo "OK"
else
    echo "❌ FAILED - File not found"
    ERRORS=$((ERRORS + 1))
fi

# Check 4: Verify Jenkinsfile has NODE_OPTIONS
echo -n "✓ Checking Jenkinsfile for NODE_OPTIONS... "
if grep -q "NODE_OPTIONS" Jenkinsfile; then
    echo "OK"
else
    echo "⚠️  WARNING - NODE_OPTIONS not found in Jenkinsfile"
fi

# Check 5: Verify build scripts exist
echo -n "✓ Checking build-production.sh... "
if [ -f "build-production.sh" ]; then
    echo "OK"
else
    echo "⚠️  WARNING - File not found"
fi

echo ""
if [ $ERRORS -eq 0 ]; then
    echo "=========================================="
    echo "✅ All critical checks passed!"
    echo "=========================================="
    echo ""
    echo "Next steps:"
    echo "1. Commit the changes:"
    echo "   git add ."
    echo "   git commit -m 'fix: Add Node.js 17+ compatibility for Angular build'"
    echo ""
    echo "2. Push to trigger Jenkins build:"
    echo "   git push"
    echo ""
    echo "3. If Jenkins still fails, see JENKINS_BUILD_FIX.md"
    exit 0
else
    echo "=========================================="
    echo "❌ $ERRORS critical check(s) failed"
    echo "=========================================="
    echo "Please review the errors above before committing"
    exit 1
fi
