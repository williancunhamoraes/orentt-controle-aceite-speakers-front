import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { mensagemErro } from '../../core/api-erro';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', Validators.required],
  });
  readonly erro = signal<string | null>(null);
  readonly enviando = signal(false);
  readonly expirou = this.route.snapshot.queryParamMap.has('expirou');

  entrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.erro.set(null);
    this.enviando.set(true);
    const { email, senha } = this.form.getRawValue();
    this.auth.login(email, senha).subscribe({
      next: () => {
        const voltar = this.route.snapshot.queryParamMap.get('voltar');
        this.router.navigateByUrl(voltar && voltar.startsWith('/') ? voltar : '/eventos');
      },
      error: err => {
        this.erro.set(mensagemErro(err, 'E-mail ou senha inválidos.'));
        this.enviando.set(false);
      },
    });
  }
}
