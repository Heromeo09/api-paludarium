import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';

// Configuration extraite de tes fichiers de projet
const firebaseConfig = {
  apiKey: "AIzaSyBxPtG-8rs9io10-nl_grBFGZMMCbw-5Y0",
  authDomain: "paludarium-70ab6.firebaseapp.com",
  projectId: "paludarium-70ab6",
  storageBucket: "paludarium-70ab6.firebasestorage.app",
  messagingSenderId: "1002649044604",
  appId: "1:1002649044604:android:ab2b68d2dfc087c243abf9"
};

export const appConfig: ApplicationConfig = {
  providers: [
    // Permet de faire les appels vers ton API FastAPI
    provideHttpClient(),
    
    // Initialisation de Firebase avec tes clés
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    
    // Service d'authentification pour la connexion/inscription
    provideAuth(() => getAuth())
  ]
};