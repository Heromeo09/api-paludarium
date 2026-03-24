import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profil.html',
  styleUrl: './profil.css'
})
export class ProfilComponent {
  private http = inject(HttpClient);
  private apiUrl = 'http://192.168.10.1:8000';

  @Input() email: string = '';
  @Input() role: string = '';
  @Output() onDeconnexion = new EventEmitter<void>();

  nouvelInviteNom: string = '';
  nouvelInviteEmail: string = '';
  nouvelInviteMdp: string = '';
  nouvelInviteIp: string = '';

  demanderDeconnexion() {
    this.onDeconnexion.emit();
  }

  creerInvite() {
    if (!this.nouvelInviteNom || !this.nouvelInviteEmail || !this.nouvelInviteMdp || !this.nouvelInviteIp) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    const payload = {
      email: this.nouvelInviteEmail,
      password: this.nouvelInviteMdp,
      nom_profil: this.nouvelInviteNom,
      role: "user",
      pi_ip: this.nouvelInviteIp
    };

    this.http.post(`${this.apiUrl}/api/admin/create-user`, payload).subscribe({
      next: () => {
        alert(`L'utilisateur ${this.nouvelInviteNom} a été créé avec succès !`);
        this.nouvelInviteNom = '';
        this.nouvelInviteEmail = '';
        this.nouvelInviteMdp = '';
        this.nouvelInviteIp = '';
      },
      error: (err) => {
        console.error(err);
        alert("Erreur lors de la création.");
      }
    });
  }
}