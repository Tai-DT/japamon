#!/bin/bash

echo "🇯🇵 Testing Yahoo Japan Image Search Integration"
echo "=================================================="
echo ""
echo "📡 Backend URL: http://localhost:3000"
echo ""

# Check if backend is running
if ! curl -s http://localhost:3000 > /dev/null; then
    echo "❌ Backend is not running!"
    echo "💡 Start backend: cd backend && npm run start:dev"
    exit 1
fi

echo "✅ Backend is running"
echo ""
echo "📝 To seed N5 Lesson 1 with Yahoo Japan images:"
echo ""
echo "   Option 1 (Recommended): Use Admin Dashboard"
echo "   1. Open http://localhost:3001"
echo "   2. Login with admin@japamon.com / admin123"
echo "   3. Go to 'Quản lý Từ vựng'"
echo "   4. Click '📚 Seed N5 Bài 1 (với hình ảnh)'"
echo ""
echo "   Option 2: Use command line script"
echo "   1. Get admin token from Admin Dashboard (localStorage.getItem('admin_token'))"
echo "   2. Run: ADMIN_TOKEN=your_token cd backend && npx ts-node scripts/seed-n5-lesson1.ts"
echo ""
echo "📚 See SEED_N5_LESSON1_GUIDE.md for detailed instructions"
echo ""
