import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Suggestion } from '../../models/suggestion';
import { SuggestionService } from '../../core/services/suggestion.service';

@Component({
  selector: 'app-suggestion-details',
  templateUrl: './suggestion-details.component.html',
  styleUrls: ['./suggestion-details.component.css']
})
export class SuggestionDetailsComponent implements OnInit {
  suggestion?: Suggestion;
  loading = false;
  isEditing = false;
  editForm!: FormGroup;

  categories: string[] = [
    'Infrastructure et bâtiments',
    'Technologie et services numériques',
    'Restauration et cafétéria',
    'Hygiène et environnement',
    'Transport et mobilité',
    'Activités et événements',
    'Sécurité',
    'Communication interne',
    'Accessibilité',
    'Autre'
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: SuggestionService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initEditForm();
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading = true;
    this.service.getSuggestionById(id).subscribe({
      next: (data) => {
        this.suggestion = data;
        this.loading = false;
        this.patchEditForm(data);
      },
      error: (err) => {
        console.error('Error loading suggestion:', err);
        this.loading = false;
      }
    });
  }

  initEditForm(): void {
    this.editForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5), Validators.pattern('^[A-Z][a-zA-Z]*$')]],
      description: ['', [Validators.required, Validators.minLength(30)]],
      category: ['', Validators.required]
    });
  }

  patchEditForm(suggestion: Suggestion): void {
    this.editForm.patchValue({
      title: suggestion.title,
      description: suggestion.description,
      category: suggestion.category
    });
  }

  get f() { return this.editForm.controls; }

  back() {
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (!this.isEditing && this.suggestion) {
      this.patchEditForm(this.suggestion);
    }
  }

  saveChanges(): void {
    if (this.editForm.invalid || !this.suggestion) return;

    const payload: Suggestion = {
      ...this.suggestion,
      title: this.editForm.get('title')?.value,
      description: this.editForm.get('description')?.value,
      category: this.editForm.get('category')?.value,
      status: 'en_attente' // Reset status to pending for admin review
    };

    this.service.updateSuggestion(this.suggestion.id, payload).subscribe({
      next: (updated) => {
        this.suggestion = updated;
        this.isEditing = false;
        this.patchEditForm(updated);
      },
      error: (err) => console.error('Error updating suggestion:', err)
    });
  }

  delete(): void {
    if (this.suggestion && confirm('Êtes-vous sûr de vouloir supprimer cette suggestion ?')) {
      this.service.deleteSuggestion(this.suggestion.id).subscribe({
        next: () => {
          this.router.navigate(['..'], { relativeTo: this.route });
        },
        error: (err) => console.error('Error deleting suggestion:', err)
      });
    }
  }
}
