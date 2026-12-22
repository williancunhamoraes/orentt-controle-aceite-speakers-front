import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { mensagemErro } from '../../core/api-erro';
import { AuthService } from '../../core/auth/auth.service';
import { ROLE_LABEL, Usuario } from '../../models/usuario.model';
import { UsuariosService } from '../../services/usuarios.service';
import { ConfirmService } from '../../shared/confirm/confirm.service';
import { formatarData } from '../../utils/datas';
import { environment } from '../../../environments/environment';

/** Administradores (só o super admin acessa). Viewers ficam em "Liberação de acesso". */
@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.scss',
})
export class UsuariosComponent {
  private readonly service = inject(UsuariosService);
  readonly auth = inject(AuthService);
  private readonly confirmacao = inject(ConfirmService);

  readonly usuarios = signal<Usuario[]>([]);
  readonly erro = signal<string | null>(null);
  readonly sucesso = signal<string | null>(null);
  readonly enviando = signal(false);
  readonly roleLabel = ROLE_LABEL;
  readonly data = formatarData;
  readonly senhaPadrao = environment.senhaPadrao;

  readonly form = inject(FormBuilder).nonNullable.group({
    nome: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });

  constructor() {
    this.carregar();
  }

  criar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.limparMensagens();
    this.service.criar(this.form.getRawValue()).subscribe({
      next: u => {
        this.sucesso.set(`Administrador criado. Login: ${u.email} | senha inicial: ${environment.senhaPadrao}`);
        this.form.reset();
        this.enviando.set(false);
        this.carregar();
      },
      error: err => {
        this.erro.set(mensagemErro(err));
        this.enviando.set(false);
      },
    });
  }

  async reenviarSenha(u: Usuario): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Redefinir senha',
      mensagem: `Redefinir a senha de ${u.email} para a senha padrão? A senha atual deixará de funcionar.`,
      confirmarTexto: 'Redefinir',
    });
    if (!ok) return;
    this.limparMensagens();
    this.service.reenviarSenha(u.id).subscribe({
      next: () => this.sucesso.set(`Senha de ${u.email} redefinida para: ${environment.senhaPadrao}`),
      error: err => this.erro.set(mensagemErro(err)),
    });
  }

  async excluir(u: Usuario): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Excluir administrador',
      mensagem: `Excluir o administrador ${u.email}?`,
      confirmarTexto: 'Excluir',
      perigo: true,
    });
    if (!ok) return;
    this.limparMensagens();
    this.service.excluir(u.id).subscribe({
      next: () => {
        this.usuarios.update(l => l.filter(x => x.id !== u.id));
        this.sucesso.set(`Administrador ${u.email} excluído.`);
      },
      error: err => this.erro.set(mensagemErro(err)),
    });
  }

  private limparMensagens(): void {
    this.erro.set(null);
    this.sucesso.set(null);
  }

  private carregar(): void {
    this.service.listar().subscribe({
      next: l => this.usuarios.set(l),
      error: err => this.erro.set(mensagemErro(err)),
    });
  }
}
