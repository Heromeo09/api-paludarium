import { Component, OnInit, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { 
  Auth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  idToken 
} from '@angular/fire/auth';
import { Subscription } from 'rxjs';

import { ProfilComponent } from './profil/profil';

Chart.register(...registerables);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, ProfilComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private http = inject(HttpClient);
  private auth = inject(Auth);
  
  // URL de ton API corrigée
  private apiUrl = 'http://192.168.10.1:8000';

  estConnecte: boolean = false;
  modeInscription: boolean = false; 
  pageActive: 'live' | 'charts' | 'profil' = 'live';

  emailUtilisateur: string = "";
  mdpUtilisateur: string = "";

  utilisateurRole: string = "user";
  emailActuel: string = "";

  statusMessage: string = "En attente de connexion...";
  donneesCapteurs: any = {
    temperature_air: "--", humidite: "--", niveau_eau: "--",
    temperature_eau: "--", luminosite: "--"
  };

  charts: any = {};
  private authSubscription!: Subscription;

  ngOnInit() {
    this.authSubscription = idToken(this.auth).subscribe(token => {
      if (token) {
        this.estConnecte = true;
        localStorage.setItem('token', token);
        this.recupererProfil(); 
        this.demarrerRecuperation();
      } else {
        this.estConnecte = false;
        localStorage.removeItem('token');
      }
    });
  }

  basculerInscription() {
    this.modeInscription = !this.modeInscription;
    this.emailUtilisateur = "";
    this.mdpUtilisateur = "";
  }

  async connexion() {
    if (!this.emailUtilisateur || !this.mdpUtilisateur) return alert("Remplissez tous les champs.");
    try {
      await signInWithEmailAndPassword(this.auth, this.emailUtilisateur, this.mdpUtilisateur);
      this.statusMessage = "Connexion réussie";
    } catch (error: any) { alert("Erreur : " + error.message); }
  }

  async inscrire() {
    if (!this.emailUtilisateur || !this.mdpUtilisateur) return alert("Remplissez tous les champs.");
    try {
      await createUserWithEmailAndPassword(this.auth, this.emailUtilisateur, this.mdpUtilisateur);
      const payload = {
        email: this.emailUtilisateur, password: this.mdpUtilisateur,
        nom_profil: this.emailUtilisateur.split('@')[0],
        role: "admin",
        pi_ip: "192.168.10.1"
      };
      this.http.post(`${this.apiUrl}/api/admin/create-user`, payload).subscribe({
        next: () => { alert("Compte Admin créé !"); this.modeInscription = false; }
      });
    } catch (error: any) { alert("Erreur d'inscription : " + error.message); }
  }

  async deconnexion() {
    await signOut(this.auth);
    this.estConnecte = false;
    this.pageActive = 'live';
    this.statusMessage = "Déconnecté";
    localStorage.removeItem('token');
  }

  recupererProfil() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    this.http.get(`${this.apiUrl}/api/user/profile`, { headers }).subscribe({
      next: (user: any) => {
        this.utilisateurRole = user.role;
        this.emailActuel = user.email;
      },
      error: () => console.error("Impossible de charger le profil.")
    });
  }

  demarrerRecuperation() {
    this.recupererDonneesLive();
    setInterval(() => { if (this.estConnecte) this.recupererDonneesLive(); }, 5000);
    setInterval(() => { if (this.estConnecte && this.pageActive === 'charts') this.recupererHistorique(); }, 30000);
  }

  recupererDonneesLive() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    this.http.get(`${this.apiUrl}/api/capteurs/live`, { headers }).subscribe({
      next: (data: any) => {
        this.donneesCapteurs = data;
        this.statusMessage = `Connecté - Maj: ${new Date().toLocaleTimeString()}`;
      },
      error: () => this.statusMessage = "Erreur Serveur"
    });
  }

  changerPage(page: 'live' | 'charts' | 'profil') {
    this.pageActive = page;
    if (page === 'charts') setTimeout(() => this.recupererHistorique(), 100);
  }

  recupererHistorique() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    this.http.get(`${this.apiUrl}/api/historique`, { headers }).subscribe((data: any) => {
      this.dessinerGraphique('chartAir', 'Temp. Air', data.temp_air, '#E67E22');
      this.dessinerGraphique('chartHum', 'Humidité', data.hum_air, '#3498DB');
      this.dessinerGraphique('chartEau', 'Temp. Eau', data.temp_eau, '#1ABC9C');
      this.dessinerGraphique('chartLum', 'Luminosité', data.lum_rgb, '#F1C40F');
    });
  }

  dessinerGraphique(id: string, label: string, donnees: number[], couleur: string) {
    const ctx = document.getElementById(id) as HTMLCanvasElement;
    if (!ctx) return; 
    if (this.charts[id]) { this.charts[id].destroy(); }
    this.charts[id] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: donnees.map((_, i) => i),
        datasets: [{ label: label, data: donnees, borderColor: couleur, backgroundColor: couleur + '33', fill: true, tension: 0.4, pointRadius: 0 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
  }
}