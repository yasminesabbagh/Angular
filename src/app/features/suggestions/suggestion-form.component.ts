import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Suggestion } from '../../models/suggestion';
import { SuggestionService } from '../../core/services/suggestion.service';

@Component({
  selector: 'app-suggestion-form',
  templateUrl: './suggestion-form.component.html',
  styleUrls: ['./suggestion-form.component.css']
})
export class SuggestionFormComponent implements OnInit {
  form!: FormGroup;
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

  statuses: string[] = ['en_attente', 'acceptee', 'refusee'];

  editingId?: number;

  constructor(
    private fb: FormBuilder,
    public router: Router,
    private route: ActivatedRoute,
    private service: SuggestionService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5), Validators.pattern('^[A-Z][a-zA-Z]*$')]],
      description: ['', [Validators.required, Validators.minLength(30)]],
      category: ['', Validators.required],
      date: [{ value: new Date().toISOString().substring(0,10), disabled: true }],
      status: [{ value: 'en_attente', disabled: true }, Validators.required]
    });

    // check route to see if we're editing
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.editingId = id;
      this.service.getSuggestionById(id).subscribe({
        next: (s) => {
          // Enable status field for editing
          this.form.get('status')?.enable();
          
          // patch form (date needs formatting for input[type=date])
          const dateStr = s.date ? new Date(s.date).toISOString().substring(0,10) : new Date().toISOString().substring(0,10);
          this.form.patchValue({
            title: s.title,
            description: s.description,
            category: s.category,
            date: dateStr,
            status: s.status
          });
        },
        error: (err) => console.error('Error loading suggestion for edit', err)
      });
    }
  }

  get f() { return this.form.controls; }

  submit() {
    if (this.form.invalid) return;
    // include disabled controls
    const raw = this.form.getRawValue();

    const payload: Suggestion = {
      id: this.editingId ?? 0,
      title: raw.title,
      description: raw.description,
      category: raw.category,
      date: raw.date ? new Date(raw.date) : new Date(),
      status: raw.status || 'en_attente',
      nbLikes: 0
    };

    if (this.editingId) {
      // update
      this.service.updateSuggestion(this.editingId, payload).subscribe({
        next: () => this.router.navigate(['/listSuggestion']),
        error: (err) => console.error('Error updating suggestion', err)
      });
    } else {
      // add
      this.service.addSuggestion(payload).subscribe({
        next: () => this.router.navigate(['/listSuggestion']),
        error: (err) => console.error('Error adding suggestion', err)
      });
    }
  }

  cancel() {
    this.router.navigate(['/listSuggestion']);
  }
}
