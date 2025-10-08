import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoginService } from '../../services/login.service';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { NgIf } from '@angular/common';
import { JwtServiceService } from '../../services/jwt-service.service';
import { AuthService } from 'app/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    NgIf
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string | null = null;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService,
    private router: Router,
    private jwtService: JwtServiceService,
    private auth: AuthService
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.invalid || this.loading) return;

    this.errorMessage = null;
    this.loading = true;

    this.loginService.login(this.loginForm.value).subscribe({
      next: (token: string) => {
        if (!token) {
          this.errorMessage = 'Nevalidan odgovor servera (nema tokena).';
          this.loading = false;
          return;
        }

        this.auth.setToken(token);

        document.cookie = `accessToken=${token}; Path=/; Max-Age=${60 * 60 * 24}; SameSite=Lax`;

        const roles = this.jwtService.getRolesFromToken(token);
        localStorage.setItem('roles', JSON.stringify(roles));

        const user_id = this.jwtService.getUserIdFromToken(token);
        if (user_id) localStorage.setItem('user_id', user_id);

        localStorage.setItem('isLoggedIn', 'true');

        this.router.navigate(['universities']);
        this.loading = false;
      },
      error: (error) => {
        console.error('Login error:', error);
        this.errorMessage = 'Login failed. Please try again.';
        this.loading = false;
      }
    });
  }
}
