import { Component, OnInit } from '@angular/core';
import { Suggestion } from '../../models/suggestion';
import { SuggestionService } from '../../core/services/suggestion.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-list-suggestion',
  templateUrl: './list-suggestion.component.html',
  styleUrls: ['./list-suggestion.component.css']
})
export class ListSuggestionComponent implements OnInit {
  searchTerm: string = '';
  suggestions: Suggestion[] = [];
  favorites: Suggestion[] = [];
  loading = false;
  errorMsg: string | null = null;

  constructor(
    private service: SuggestionService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadSuggestions();
  }

  loadSuggestions(): void {
    this.loading = true;
    this.service.getSuggestionsList().subscribe({
      next: (data) => {
        this.suggestions = data;
        this.loading = false;
        this.errorMsg = null;
      },
      error: (err) => {
        console.error('Error loading suggestions:', err);
        this.loading = false;
        this.errorMsg = 'Impossible de charger les suggestions. Vérifiez que le backend est démarré.';
      }
    });
  }

  get filteredSuggestions(): Suggestion[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.suggestions;
    return this.suggestions.filter(s =>
      s.title.toLowerCase().includes(term) || s.category.toLowerCase().includes(term)
    );
  }

  like(s: Suggestion): void {
    if (s.status === 'refusee') return;
    const newNbLikes = (s.nbLikes || 0) + 1;
    this.service.updateSuggestionLikes(s.id, newNbLikes).subscribe({
      next: (updated) => {
        s.nbLikes = newNbLikes;
      },
      error: (err) => console.error('Error updating likes:', err)
    });
  }

  toggleFavorite(s: Suggestion): void {
    if (s.status === 'refusee') return;
    s.isFavorite = !s.isFavorite;
    if (s.isFavorite) {
      if (!this.favorites.find(f => f.id === s.id)) this.favorites.push(s);
    } else {
      this.favorites = this.favorites.filter(f => f.id !== s.id);
    }
  }

  deleteSuggestion(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette suggestion ?')) {
      this.service.deleteSuggestion(id).subscribe({
        next: () => {
          this.suggestions = this.suggestions.filter(s => s.id !== id);
          this.favorites = this.favorites.filter(s => s.id !== id);
        },
        error: (err) => console.error('Error deleting suggestion:', err)
      });
    }
  }
}
