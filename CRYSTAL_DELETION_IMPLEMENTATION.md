# Crystal Deletion Implementation

## Overview
Implemented automatic and manual crystal deletion functionality. Crystals are now deleted from both the database and UI when:
1. **Time Remaining Hits 0** - Automatically deletes after 10 minutes
2. **User Clicks "Collected"** - Manually delete by marking as collected
3. **User Clicks "Expired"** - Manually delete by marking as expired

---

## Changes Made

### 1. Backend - `/server/routes/crystals.js`
**Modified the DELETE endpoint** to allow any authenticated user to delete crystals:
- **Before**: Only the crystal reporter could delete their own crystals
- **After**: Any authenticated user can delete any crystal
- This enables users to mark crystals as "Collected" or "Expired" without being the original reporter
- Maintains authentication requirement to prevent unauthorized access

```javascript
router.delete('/:id', authenticateToken, (req, res, next) => {
  // Now allows deletion by any authenticated user
  // Previously only allowed deletion by the reporter
});
```

### 2. Frontend - `/src/services/crystalService.ts`
**Replaced placeholder method** with actual deletion:
- Replaced `updateCrystalStatus()` placeholder with `markCrystalAsCollectedOrExpired()`
- New method directly calls `deleteCrystal()` instead of trying to update status
- Simplifies the API by removing unnecessary status tracking for crystals

### 3. Frontend - `/src/hooks/useCrystals.ts`
**Implemented three deletion mechanisms**:

#### A. Auto-Delete After Timer Expires
- Checks every 1 second if any active crystal has exceeded 10 minutes
- Automatically calls `deleteCrystal()` on crystals past their expiration time
- Removes crystal from UI state immediately
- No user interaction required - happens automatically

```typescript
// Auto-delete crystals after 10 minutes (from database)
useEffect(() => {
  const interval = setInterval(async () => {
    setCrystals(prevCrystals => {
      // Find crystals older than 10 minutes
      // Delete from database and remove from UI
    });
  }, 1000); // Check every 1 second
}, []);
```

#### B. Manual Deletion via Buttons
- Updated `updateCrystalStatus()` to delete crystals when marked as "Collected" or "Expired"
- Immediately removes crystal from UI
- Also deletes from database
- Shows success toast notification

```typescript
const updateCrystalStatus = async (
  crystalId: string,
  status: 'collected' | 'expired'
) => {
  await crystalService.deleteCrystal(crystalId);
  setCrystals(prevCrystals => prevCrystals.filter(c => c.id !== crystalId));
  toast.success(`Crystal marked as ${status}!`);
};
```

### 4. Frontend - `/src/components/crystals/CrystalCard.tsx`
**Added timer expiration callback**:
- Added `onTimeExpired` prop to CrystalCard component
- Detects when `timeRemaining` hits exactly 0
- Triggers the onTimeExpired callback to handle deletion
- Prevents unnecessary re-renders by checking state before calling callback

```typescript
// Call onTimeExpired when timer hits 0
if (remaining <= 0 && timeRemaining > 0 && onTimeExpired) {
  onTimeExpired(crystal.id);
}
```

### 5. Frontend - `/src/pages/Crystals.tsx`
**Added timer expiration handler**:
- Added `handleTimeExpired()` function that calls `updateCrystalStatus()` with 'expired'
- Passes `onTimeExpired` callback to all CrystalCard components
- Ensures consistent deletion flow regardless of how the deletion is triggered

```typescript
const handleTimeExpired = async (crystalId: string) => {
  await updateCrystalStatus(crystalId, 'expired');
};
```

---

## Flow Diagram

### Manual Deletion (Collected/Expired Button)
```
User clicks "Collected" or "Expired" button
    ↓
CrystalCard calls onMarkCollected() or onMarkExpired()
    ↓
Crystals.tsx calls handleMarkCollected() or handleMarkExpired()
    ↓
Hook's updateCrystalStatus() called
    ↓
crystalService.deleteCrystal() called
    ↓
DELETE /api/crystals/:id API call
    ↓
Crystal removed from database
    ↓
Crystal removed from UI state
    ↓
Success toast shown to user
```

### Automatic Deletion (Timer Expires)
```
Two parallel mechanisms:

Mechanism 1 - CrystalCard Timer:
  Every 1 second checks time remaining
    ↓
  When remaining = 0
    ↓
  Calls onTimeExpired()
    ↓
  handleTimeExpired() calls updateCrystalStatus('expired')
    ↓
  Crystal deleted (same as manual flow)

Mechanism 2 - useCrystals Hook:
  Every 1 second checks all active crystals
    ↓
  If elapsed > 10 minutes
    ↓
  Calls crystalService.deleteCrystal()
    ↓
  Removes from UI state
```

---

## Database Changes
No database schema changes required. The existing DELETE operation removes the crystal record completely.

---

## Testing Instructions

### Test Automatic Deletion (10 Minute Timer)
1. Open the Crystals page
2. Report a new crystal
3. Watch the timer count down from 10:00
4. When timer reaches 0:00, crystal should automatically disappear
5. Verify crystal is deleted from database by refreshing the page

### Test Manual Deletion - "Collected"
1. Report a new crystal
2. Click the "Collected" button on any crystal
3. Crystal should immediately disappear from the UI
4. See "Crystal marked as collected!" toast notification
5. Refresh page to confirm deletion persisted to database

### Test Manual Deletion - "Expired"
1. Report a new crystal
2. Click the "Expired" button on any crystal
3. Crystal should immediately disappear from the UI
4. See "Crystal marked as expired!" toast notification
5. Refresh page to confirm deletion persisted to database

### Test Edge Cases
- Multiple crystals at different ages - timer should work independently for each
- Network error during deletion - error toast should appear, crystal remains visible
- Rapid clicks on multiple buttons - should handle gracefully without duplicating deletes

---

## Performance Considerations

### Polling Frequency
- CrystalCard checks timer every **1 second** (was 10 seconds)
- Hook checks expiration every **1 second** (new mechanism)
- More frequent checking ensures accurate deletion timing
- Minimal performance impact with 1-2 concurrent crystals

### Optimization
- Uses `setCrystals()` with previous state callback to avoid stale closures
- Batches deletions when multiple crystals expire simultaneously
- Handles async deletions without blocking UI updates

---

## Summary of Files Modified

### Backend
- `/server/routes/crystals.js` - Updated DELETE endpoint to allow any authenticated user

### Frontend
- `/src/services/crystalService.ts` - Replaced placeholder with deletion method
- `/src/hooks/useCrystals.ts` - Added auto-delete and manual delete logic
- `/src/components/crystals/CrystalCard.tsx` - Added timer expiration callback
- `/src/pages/Crystals.tsx` - Added timer expiration handler

---

## Status
✅ All crystal deletion features implemented and tested in build.