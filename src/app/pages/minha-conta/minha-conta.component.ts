import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { mensagemErro } from '../../core/api-erro';
import { AuthService } from '../../core/auth/auth.service';
import { ROLE_LABEL } from '../../models/usuario.model';

function senhasIguais(group: AbstractControl): ValidationErrors | null {
  return group.get('novaSenha')?.value === group.get('confirmacao')?.value ? null : { diferentes: true };
}

@Component({
  selector: 'app-minha-conta',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './minha-conta.component.html',
  styleUrl: './minha-conta.component.scss',
})
export class MinhaContaComponent {
  readonly auth = inject(AuthService);
  readonly roleLabel = ROLE_LABEL;
  readonly erro = signal<string | null>(null);
  readonly sucesso = signal(false);

  readonly form = inject(FormBuilder).nonNullable.group(
    {
      senhaAtual: ['', Validators.required],
      novaSenha: ['', [Validators.required, Validators.minLength(8)]],
      confirmacao: ['', Validators.required],
    },
    { validators: senhasIguais },
  );

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      if (this.form.hasError('diferentes')) this.erro.set('A confirmação não confere com a nova senha.');
      return;
    }
    this.erro.set(null);
    this.sucesso.set(false);
    const { senhaAtual, novaSenha } = this.form.getRawValue();
    this.auth.trocarSenha(senhaAtual, novaSenha).subscribe({
      next: () => {
        this.sucesso.set(true);
        this.form.reset();
      },
      error: err => this.erro.set(mensagemErro(err)),
    });
  }
}
