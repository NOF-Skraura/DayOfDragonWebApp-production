# Bug Fixes Applied

## Overview
Fixed two critical issues:
1. **Notifications API 404 Error** - Missing notifications endpoint
2. **Dragons Not Displaying** - Missing dragon name field handling

---

## FIX 1: Notifications API 404 Error

### Problem
- Browser console showed: `[HTTP/1.1 404 Not Found]` when posting to `/api/notifications`
- Error: `JSON.parse: unexpected character` - trying to parse 404 HTML as JSON
- Notifications feature was completely broken

### Root Causes
1. Notifications route file didn't exist
2. Route not registered in server
3. API client lacked notifications endpoint
4. Notifications table missing from database schema

### Changes Made

#### 1. **Created `/server/routes/notifications.js`**
- Implemented full CRUD operations:
  - `GET /` - Fetch notifications for user on server
  - `POST /` - Create new notification
  - `PUT /:id` - Update notification
  - `DELETE /:id` - Delete notification
  - `PATCH /:id/toggle` - Toggle enabled status
- All endpoints require authentication
- Proper error handling and validation

#### 2. **Updated `/server/index.js`**
- Added import: `import notificationRoutes from './routes/notifications.js';`
- Registered route: `app.use('/api/notifications', notificationRoutes);`

#### 3. **Updated `/src/lib/api.ts`**
- Added notifications endpoint group:
  ```typescript
  notifications: {
    getAll: (serverId: string) => fetchAPI(`/notifications?serverId=${serverId}`),
    create: (data: any) => fetchAPI('/notifications', { method: 'POST', ... }),
    update: (id: string, data: any) => fetchAPI(`/notifications/${id}`, { method: 'PUT', ... }),
    delete: (id: string) => fetchAPI(`/notifications/${id}`, { method: 'DELETE' }),
    toggle: (id: string, enabled: boolean) => fetchAPI(`/notifications/${id}/toggle`, { method: 'PATCH', ... }),
  }
  ```

#### 4. **Updated `/src/services/notificationService.ts`**
- Refactored to use `api.notifications` endpoints instead of direct fetch
- Consistent error handling and logging
- Proper API integration

#### 5. **Updated `/src/hooks/useNotifications.ts`**
- Fixed `getNotifications()` call - now only passes `serverId` (removed unused `userId`)
- Fixed `createNotification()` - ensures `serverId` is included in request

#### 6. **Updated `/scripts/init-db.cjs`**
- Added notifications table creation:
  ```sql
  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    server_id TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'general',
    enabled INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
  )
  ```
- Added performance indexes:
  - `idx_notifications_user` on user_id
  - `idx_notifications_server` on server_id

---

## FIX 2: Dragons Not Displaying

### Problem
- Dragons page shows "No dragons yet. Add your first dragon to get started!"
- Even when dragons exist in the database, they don't appear
- Database has `name` column but it's never populated

### Root Causes
1. Dragon creation route didn't accept or insert `name` field
2. Dragon update route didn't handle `name` field
3. DragonForm component had no name input field
4. Created dragons had NULL names, causing display issues

### Changes Made

#### 1. **Updated `/server/routes/dragons.js` - POST endpoint**
- Added `name` to destructuring: `const { serverId, name, species, ... } = req.body;`
- Added `name` to INSERT statement:
  ```javascript
  INSERT INTO dragons (id, owner_id, server_id, name, species, gender, skin, ...)
  VALUES (?, ?, ?, ?, ?, ?, ?, ...)
  ```
- Inserts `name || null` to allow optional names

#### 2. **Updated `/server/routes/dragons.js` - PUT endpoint**
- Added `name` to destructuring: `const { name, species, gender, ... } = req.body;`
- Added `name` to UPDATE statement:
  ```javascript
  UPDATE dragons 
  SET name = ?, species = ?, gender = ?, ...
  ```
- Updates with `name || null`

#### 3. **Updated `/src/components/dragons/DragonForm.tsx`**
- Added name state: `const [name, setName] = useState(dragon?.name || '');`
- Updated useEffect to manage name state alongside other fields
- Added name input field in form:
  ```tsx
  <input
    type="text"
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="Give your dragon a name..."
    maxLength={100}
  />
  ```
- Included name in form submission: `name: name.trim() || undefined`

---

## Testing Instructions

### For Notifications Fix:
1. Restart the server: `npm run dev` (or your server start command)
2. The notifications page should no longer show 404 errors
3. Create a new notification - should work without errors

### For Dragons Fix:
1. Create a new dragon with a name
2. The dragon should now appear in the Dragons list with its name
3. Edit existing dragons to add/update names
4. Dragons should display properly

### Database Reset (if needed):
If dragons/notifications were created before these fixes:
```bash
rm data/dayofdragons.db*
node scripts/init-db.cjs
```

---

## Summary of Modified Files

### Backend
- `/server/routes/notifications.js` - **Created**
- `/server/index.js` - Updated
- `/scripts/init-db.cjs` - Updated

### Frontend
- `/src/lib/api.ts` - Updated
- `/src/services/notificationService.ts` - Updated
- `/src/hooks/useNotifications.ts` - Updated
- `/src/components/dragons/DragonForm.tsx` - Updated
- `/server/routes/dragons.js` - Updated

---

## Status
✅ All fixes have been applied and are ready for testing.