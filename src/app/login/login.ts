import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent {
  username = '';
  password = '';
  isRegisterMode = false;
  errorMessage = '';
  successMessage = '';

  private authService = inject(AuthService);
  private router = inject(Router);

  toggleMode() {
    this.isRegisterMode = !this.isRegisterMode;
    this.errorMessage = '';
    this.successMessage = '';
  }

  onSubmit() {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.isRegisterMode) {
      this.authService.register({username: this.username, password: this.password}).subscribe({
        next: () => {
          this.successMessage = 'Registration successful! You can now login.';
          this.isRegisterMode = false;
        },
        error: (err) => {
          this.errorMessage = err.error?.error || 'Registration failed.';
        }
      });
    } else {
      this.authService.login({username: this.username, password: this.password}).subscribe({
        next: () => {
          this.router.navigate(['/']);
        },
        error: (err) => {
          this.errorMessage = 'Invalid username or password.';
        }
      });
    }
  }
}
