import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class SqlExecutionService {
  private apiUrl = 'http://localhost:8080/api/sql';
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  executeSql(sql: string, tableName: string, actionType: string): Observable<{message?: string, error?: string}> {
    const username = this.authService.getUsername();
    const password = this.authService.getPassword();
    
    const headers = {
      'Authorization': 'Basic ' + btoa(`${username}:${password}`),
      'Content-Type': 'application/json'
    };
    return this.http.post<{message?: string, error?: string}>(
      `${this.apiUrl}/execute`, 
      { sql, tableName, actionType }, 
      { headers }
    );
  }

  getTables(): Observable<string[]> {
    const username = this.authService.getUsername();
    const password = this.authService.getPassword();
    
    const headers = {
      'Authorization': 'Basic ' + btoa(`${username}:${password}`)
    };
    return this.http.get<string[]>(`${this.apiUrl}/tables`, { headers });
  }
}
