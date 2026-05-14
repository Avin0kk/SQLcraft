import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SqlExecutionService } from '../services/sql-execution';
import { AuthService } from '../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class NavbarComponent implements OnInit {
  tables: string[] = [];
  isDarkMode: boolean = false;
  authService = inject(AuthService);
  private sqlExecutionService = inject(SqlExecutionService);
  private router = inject(Router);

  ngOnInit() {
    this.isDarkMode = localStorage.getItem('theme') === 'dark';
    this.applyTheme();
    if (this.authService.isLoggedIn()) {
      this.fetchTables();
    }
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
    this.applyTheme();
  }

  private applyTheme() {
    if (this.isDarkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }

  fetchTables() {
    this.sqlExecutionService.getTables().subscribe({
      next: (tables) => {
        this.tables = tables;
      },
      error: (err) => console.error('Failed to fetch tables', err)
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
