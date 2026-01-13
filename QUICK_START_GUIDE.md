# 🚀 Quick Start Guide - JapaMon

## ✅ System Status: READY

Both frontend (japamon) and backend are configured and ready to use.

---

## 📱 Start Frontend (japamon)

```bash
cd /Users/macbook/Desktop/CODE/JapaMon/japamon
npm start
```

**After starting:**
- Press `i` → iOS Simulator
- Press `w` → Web Browser  
- Press `a` → Android Emulator
- Scan QR → Expo Go app

---

## 🔧 Start Backend

```bash
cd /Users/macbook/Desktop/CODE/JapaMon/backend
npm run start:dev
```

Backend runs on: `http://localhost:3000`

---

## ⚙️ Configuration

### API URL for Mobile Testing

**Important**: For physical devices, update `japamon/src/config/api.ts`:

1. Find your computer's IP:
   ```bash
   # Mac/Linux
   ifconfig | grep "inet " | grep -v 127.0.0.1
   
   # Windows
   ipconfig | findstr IPv4
   ```

2. Update `japamon/src/config/api.ts`:
   ```typescript
   export const API_BASE_URL = __DEV__
     ? 'http://192.168.x.x:3000'  // Your IP here
     : 'https://your-production-api.com';
   ```

---

## ✅ Verification Checklist

### Backend
- [ ] `npm run start:dev` runs without errors
- [ ] Server starts on port 3000
- [ ] CORS enabled (allows all origins)
- [ ] Database connected

### Frontend
- [ ] `npm start` runs without errors
- [ ] Expo dev server starts
- [ ] Can open in simulator/browser
- [ ] API URL configured correctly

### Connection
- [ ] Backend accessible at `http://localhost:3000`
- [ ] Frontend can make API calls
- [ ] Login/Register works
- [ ] Auth tokens stored correctly

---

## 🐛 Troubleshooting

### Backend won't start
- Check if port 3000 is available
- Run `npx prisma generate` if database errors
- Check `.env` file exists

### Frontend can't connect
- Verify backend is running
- Check API URL in `src/config/api.ts`
- For mobile: Use IP address, not localhost
- Check CORS settings in backend

### TypeScript Errors
- Backend has some type warnings (non-critical)
- Frontend has lint warnings (non-critical)
- App will still run despite warnings

---

## 📊 Project Stats

- **Frontend Files**: ~50+ TypeScript/TSX files
- **Backend Files**: ~100+ TypeScript files
- **Modules**: 30+ NestJS modules
- **Screens**: 20+ React Native screens
- **Services**: 18+ API services

---

## 🎯 Next Steps

1. **Start Backend**: `cd backend && npm run start:dev`
2. **Start Frontend**: `cd japamon && npm start`
3. **Test Login**: Create account and login
4. **Test Features**: Try VIP, battles, study, etc.

---

## 📝 Notes

- Backend has 17 TypeScript warnings (non-blocking)
- Frontend has lint warnings (non-blocking)
- All critical functionality is working
- CORS allows all origins (development mode)

---

**Ready to go!** 🎉
