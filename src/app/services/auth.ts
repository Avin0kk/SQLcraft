import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private loggedIn = false;
  private currentUser: string | null = null;
  private currentPassword: string | null = null;
  private apiUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient) {
    const savedUser = localStorage.getItem('currentUser');
    const savedPass = localStorage.getItem('currentPassword');
    if (savedUser && savedPass) {
      this.loggedIn = true;
      this.currentUser = savedUser;
      this.currentPassword = savedPass;
    }
  }

  login(credentials: {username: string, password: string}): Observable<any> {
    const headers = {
      'Authorization': 'Basic ' + btoa(`${credentials.username}:${credentials.password}`)
    };
    
    return this.http.get(`${this.apiUrl}/me`, { headers }).pipe(
      tap(() => {
        this.loggedIn = true;
        this.currentUser = credentials.username;
        this.currentPassword = credentials.password;
        localStorage.setItem('currentUser', credentials.username);
        localStorage.setItem('currentPassword', credentials.password);
      })
    );
  }

  register(credentials: {username: string, password: string}): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, credentials);
  }

  logout() {
    this.loggedIn = false;
    this.currentUser = null;
    this.currentPassword = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentPassword');
  }

  isLoggedIn(): boolean {
    return this.loggedIn;
  }

  getUsername(): string | null {
    return this.currentUser;
  }

  getPassword(): string | null {
    return this.currentPassword;
  }
}
