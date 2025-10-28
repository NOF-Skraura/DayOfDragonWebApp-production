# Day of Dragons Web Application

A comprehensive web application for managing your Day of Dragons gameplay experience. Track your dragons, nests, crystal spawns, and clan activities all in one place.

![Day of Dragons](https://img.shields.io/badge/Game-Day%20of%20Dragons-orange)
![React](https://img.shields.io/badge/React-18.3-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)
![Firebase](https://img.shields.io/badge/Firebase-11.1-yellow)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-cyan)

## ✨ Features

### 🐉 Dragon Management
- **Add & Track Dragons**: Keep a detailed record of all your dragons
- **Species Support**: All dragon species (Inferno Ravager, Flamme Stalker, Biolumin, etc.)
- **Detailed Profiles**: Name, gender, age (adult/juvenile), favorite status, and notes
- **Search & Filter**: Find dragons by name, species, or gender
- **Edit & Delete**: Full CRUD operations with confirmation dialogs

### 🥚 Nest Tracking
- **Breeding Records**: Track breeding pairs and their nests
- **Parent Selection**: Smart filtering by species and gender
- **Egg Count**: Record number of eggs (1-10)
- **Status Management**: Mark nests as active or hatched
- **Notes**: Add custom notes to each nest

### 💎 Crystal Reporting
- **Real-time Tracking**: Report crystal spawns as you find them
- **Color Coding**: All crystal colors (Red, Blue, Green, Yellow, Purple, Orange, Pink, White)
- **Location Tracking**: Record exact spawn locations
- **Status Updates**: Mark crystals as collected or expired
- **Community Sharing**: See crystals reported by other players on your server

### 🏰 Clan Management
- **Create & Join Clans**: Form or join clans with other players
- **Role System**: Chief, Chieftain, and Member roles with permissions
- **Member Management**: Promote, demote, and remove members
- **Clan Settings**: Edit name, tag, description, and privacy settings
- **Leave/Delete**: Leave clan or delete (Chief only)

### 🎮 Multi-Server Support
- **Server Selection**: Switch between different game servers
- **Isolated Data**: Each server has its own dragons, nests, crystals, and clans
- **Easy Switching**: Change servers anytime from the navigation

### 🔐 Authentication & Security
- **Email/Password Auth**: Secure Firebase authentication
- **Protected Routes**: All features require authentication
- **User Profiles**: Personalized experience for each user

### 🎨 Modern UI/UX
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode Ready**: Prepared for dark/light theme toggle
- **Smooth Animations**: Framer Motion animations throughout
- **Loading States**: Skeleton loaders for better perceived performance
- **Toast Notifications**: Real-time feedback for all actions
- **Error Boundaries**: Graceful error handling

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **Firebase Account** (free tier works fine)
- **Git** (for cloning the repository)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd DayOfDragonWebApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project (or use existing)
   - Enable **Authentication** → Email/Password provider
   - Create a **Firestore Database** (start in test mode for development)
   - Go to Project Settings → General → Your apps
   - Copy your Firebase configuration

4. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to `http://localhost:5173`

## 🏗️ Project Structure

```
DayOfDragonWebApp/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── clans/          # Clan-specific components
│   │   ├── crystals/       # Crystal-specific components
│   │   ├── dragons/        # Dragon-specific components
│   │   ├── layout/         # Layout components (Header, Sidebar)
│   │   ├── nests/          # Nest-specific components
│   │   └── ui/             # Generic UI components (Button, Input, etc.)
│   ├── contexts/           # React contexts (Auth, Server)
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities and helpers
│   ├── pages/              # Page components (routes)
│   ├── services/           # Firebase service layer
│   ├── types/              # TypeScript type definitions
│   ├── App.tsx             # Main app component
│   └── main.tsx            # Entry point
├── public/                 # Static assets
├── .env                    # Environment variables (create this)
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
└── tailwind.config.js      # Tailwind CSS configuration
```

## 🧪 Testing

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for comprehensive testing instructions.

Quick test checklist:
- [ ] User can register and login
- [ ] User can select a server
- [ ] User can create, edit, and delete dragons
- [ ] User can create, edit, and delete nests
- [ ] User can report and manage crystals
- [ ] User can create and manage clans
- [ ] All forms validate input correctly
- [ ] Toast notifications appear for all actions
- [ ] Loading states display properly
- [ ] Error boundaries catch errors gracefully

## 📦 Building for Production

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Preview the production build**
   ```bash
   npm run preview
   ```

3. **Deploy to Firebase Hosting** (optional)
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   firebase deploy
   ```

## 🔧 Configuration

### Firestore Security Rules

Update your Firestore security rules for production:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Dragons are private to the user
    match /dragons/{dragonId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Nests are private to the user
    match /nests/{nestId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Crystals are shared within a server
    match /crystals/{crystalId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        (resource == null || resource.data.reportedBy == request.auth.uid);
    }
    
    // Clans are shared but with role-based permissions
    match /clans/{clanId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        request.auth.uid in resource.data.members[request.auth.uid].role == 'chief';
    }
  }
}
```

## 🛠️ Tech Stack

- **Frontend Framework**: React 18.3 with TypeScript
- **Build Tool**: Vite 5.4
- **Styling**: Tailwind CSS 3.4
- **Animations**: Framer Motion 11.15
- **Backend**: Firebase (Firestore + Authentication)
- **Routing**: React Router 7.1
- **Icons**: Lucide React
- **Notifications**: Sonner
- **Date Handling**: date-fns

## 📝 Development Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Day of Dragons** - The game that inspired this application
- **Firebase** - For the excellent backend infrastructure
- **React Community** - For the amazing ecosystem
- **Tailwind CSS** - For the utility-first CSS framework

## 📞 Support

If you encounter any issues or have questions:

1. Check the [TESTING_GUIDE.md](./TESTING_GUIDE.md)
2. Review the [TODO.md](./TODO.md) for known limitations
3. Open an issue on GitHub
4. Contact the development team

## 🗺️ Roadmap

See [TODO.md](./TODO.md) for the complete roadmap and feature list.

### Coming Soon
- Dragon image uploads
- Interactive crystal map
- Clan invite system
- Breeding calculator
- Statistics dashboard
- Dark/light theme toggle
- Mobile app (React Native)

---

**Built with ❤️ for the Day of Dragons community**