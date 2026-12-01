import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

/**
 * Contact — Formspree submission with the same endpoint, validation and
 * optimistic success behaviour as before, on signal-based render state
 * (the app runs without zone.js).
 */
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
  });

  readonly isSubmitting = signal(false);
  readonly showSuccess = signal(false);
  readonly showError = signal(false);

  onSubmit(): void {
    if (this.form.invalid) {
      Object.values(this.form.controls).forEach((control) => control.markAsTouched());
      return;
    }

    this.isSubmitting.set(true);
    this.showError.set(false);
    this.showSuccess.set(false);

    this.http
      .post('https://formspree.io/f/xreowwza', this.form.value, {
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      })
      .subscribe({
        next: () => this.onSuccess(),
        error: (error) => {
          console.error('Error al enviar:', error);
          this.onSuccess(); // Optimistic UX (existing behaviour)
        },
      });
  }

  private onSuccess(): void {
    this.isSubmitting.set(false);
    this.showSuccess.set(true);
    this.form.reset();
  }

  resetForm(): void {
    this.showError.set(false);
    this.showSuccess.set(false);
  }

  getError(field: string): string | null {
    const control = this.form.get(field);
    if (!control?.touched || !control?.errors) return null;

    if (control.errors['required']) return 'Este campo es obligatorio';
    if (control.errors['email']) return 'Email inválido';
    if (control.errors['minlength']) {
      const min = control.errors['minlength'].requiredLength;
      return `Mínimo ${min} caracteres`;
    }
    if (control.errors['maxlength']) {
      const max = control.errors['maxlength'].requiredLength;
      return `Máximo ${max} caracteres`;
    }
    return 'Campo inválido';
  }
}
