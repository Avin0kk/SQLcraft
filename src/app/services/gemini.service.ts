import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
  constructor(private http: HttpClient) { }

  generateSql(prompt: string, apiKey: string): Observable<string> {
    const combinedPrompt = `You are an expert SQL developer. Generate ONLY valid SQL statements based on the prompt. Do not provide any markdown formatting like \`\`\`sql, just the raw SQL text. Do not provide explanations. Just raw SQL.\n\n${prompt}`;

    const body = {
      contents: [
        {
          parts: [
            { text: combinedPrompt }
          ]
        }
      ]
    };

    const url = `${this.apiUrl}?key=${apiKey.trim()}`;
    return this.http.post<any>(url, body).pipe(
      map(response => {
        if (response.candidates && response.candidates.length > 0) {
          let text = response.candidates[0].content.parts[0].text.trim();
          // Fallback in case the AI still wraps in markdown
          if (text.startsWith('```sql')) {
            text = text.substring(6);
          } else if (text.startsWith('```')) {
            text = text.substring(3);
          }
          if (text.endsWith('```')) {
            text = text.substring(0, text.length - 3);
          }
          return text.trim();
        }
        throw new Error('No content returned from AI');
      }),
      catchError(err => {
        console.error('Gemini API Error:', err);
        return throwError(() => err);
      })
    );
  }
}
