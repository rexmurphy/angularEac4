import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../serveis/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email = '';
  contrasenya = '';
  error = '';

  constructor(private authService: AuthService, private router: Router) {}

  enviarFormulari(): void {
    const ok = this.authService.login(this.email, this.contrasenya);
    if (ok) {
      this.router.navigate(['/preferits']);
    } else {
      this.error = 'Credencials incorrectes. Prova amb admin@test.com / 1234';
    }
  }
}
