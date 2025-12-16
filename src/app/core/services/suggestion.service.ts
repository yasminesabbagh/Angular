import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Suggestion } from '../../models/suggestion';
import { SUGGESTIONS } from '../../data/suggestions.data';

@Injectable({
  providedIn: 'root'
})
export class SuggestionService {
  private suggestionUrl = 'http://localhost:3000/suggestions';

  constructor(private http: HttpClient) { }

  // GET all suggestions with fallback to in-memory SUGGESTIONS
  getSuggestionsList(): Observable<Suggestion[]> {
    return this.http.get<Suggestion[]>(this.suggestionUrl).pipe(
      catchError((err) => {
        console.warn('Backend unreachable, using in-memory suggestions fallback.', err);
        return of(SUGGESTIONS.slice());
      })
    );
  }

  // GET suggestion by id with fallback
  getSuggestionById(id: number): Observable<Suggestion> {
    return this.http.get<Suggestion>(`${this.suggestionUrl}/${id}`).pipe(
      catchError(() => {
        const found = SUGGESTIONS.find(s => s.id === id);
        return of(found as Suggestion);
      })
    );
  }

  // POST - Add new suggestion with fallback to in-memory
  addSuggestion(suggestion: Suggestion): Observable<Suggestion> {
    return this.http.post<Suggestion>(this.suggestionUrl, suggestion).pipe(
      catchError(() => {
        // fallback: assign id and push
        const maxId = SUGGESTIONS.reduce((m, s) => Math.max(m, s.id), 0);
        suggestion.id = maxId + 1;
        SUGGESTIONS.push(suggestion);
        return of(suggestion);
      })
    );
  }

  // PUT - Update suggestion with fallback to in-memory
  updateSuggestion(id: number, suggestion: Suggestion): Observable<Suggestion> {
    return this.http.put<Suggestion>(`${this.suggestionUrl}/${id}`, suggestion).pipe(
      catchError(() => {
        const idx = SUGGESTIONS.findIndex(s => s.id === id);
        if (idx >= 0) {
          SUGGESTIONS[idx] = { ...SUGGESTIONS[idx], ...suggestion } as Suggestion;
          return of(SUGGESTIONS[idx]);
        }
        return of(suggestion);
      })
    );
  }

  // DELETE - Delete suggestion with fallback
  deleteSuggestion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.suggestionUrl}/${id}`).pipe(
      catchError(() => {
        const idx = SUGGESTIONS.findIndex(s => s.id === id);
        if (idx >= 0) SUGGESTIONS.splice(idx, 1);
        return of(undefined);
      })
    );
  }

  // PUT - Update only the nbLikes field with fallback
  updateSuggestionLikes(id: number, nbLikes: number): Observable<Suggestion> {
    return this.http.put<Suggestion>(`${this.suggestionUrl}/${id}`, { nbLikes }).pipe(
      catchError(() => {
        const idx = SUGGESTIONS.findIndex(s => s.id === id);
        if (idx >= 0) {
          SUGGESTIONS[idx].nbLikes = nbLikes;
          return of(SUGGESTIONS[idx]);
        }
        return of({} as Suggestion);
      })
    );
  }
}
