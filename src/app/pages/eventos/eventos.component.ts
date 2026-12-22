import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { mensagemErro } from '../../core/api-erro';
import { AuthService } from '../../core/auth/auth.service';
import { Evento } from '../../models/evento.model';
import { EventosService } from '../../services/eventos.service';
import { ConfirmService } from '../../shared/confirm/confirm.service';
import { formatarData, vazioParaNull } from '../../utils/datas';

@Component({
  selector: 'app-eventos',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './eventos.component.html',
  styleUrl: './eventos.component.scss',
})
export class EventosComponent {
  readonly auth = inject(AuthService);
  readonly eventos = inject(EventosService);
  private readonly confirmacao = inject(ConfirmService);
  readonly data = formatarData;

  readonly form = inject(FormBuilder).nonNullable.group({
    nome: ['', Validators.required],
    descricao: [''],
    local: [''],
    dataInicio: ['', Validators.required],
    dataFim: [''],
  });
  readonly formAberto = signal(false);
  readonly editandoId = signal<number | null>(null);
  readonly erro = signal<string | null>(null);
  readonly carregando = signal(true);

  constructor() {
    this.recarregar();
  }

  novo(): void {
    this.form.reset();
    this.editandoId.set(null);
    this.erro.set(null);
    this.formAberto.set(true);
  }

  editar(e: Evento): void {
    this.form.setValue({
      nome: e.nome,
      descricao: e.descricao ?? '',
      local: e.local ?? '',
      dataInicio: e.dataInicio,
      dataFim: e.dataFim ?? '',
    });
    this.editandoId.set(e.id);
    this.erro.set(null);
    this.formAberto.set(true);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const req = {
      nome: v.nome,
      descricao: vazioParaNull(v.descricao),
      local: vazioParaNull(v.local),
      dataInicio: v.dataInicio,
      dataFim: vazioParaNull(v.dataFim),
    };
    const id = this.editandoId();
    const op = id ? this.eventos.atualizar(id, req) : this.eventos.criar(req);
    op.subscribe({
      next: () => {
        this.formAberto.set(false);
        this.recarregar();
      },
      error: err => this.erro.set(mensagemErro(err)),
    });
  }

  async excluir(e: Evento): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Excluir evento',
      mensagem: `Excluir o evento "${e.nome}"?`,
      aviso: 'Todos os participantes e acessos deste evento serão apagados. Esta ação não pode ser desfeita.',
      confirmarTexto: 'Excluir evento',
      perigo: true,
    });
    if (!ok) return;
    this.eventos.excluir(e.id).subscribe({
      next: () => {
        if (this.eventos.atualId() === e.id) this.eventos.atualId.set(null);
        this.recarregar();
      },
      error: err => this.erro.set(mensagemErro(err)),
    });
  }

  private recarregar(): void {
    this.carregando.set(true);
    this.eventos.carregar().subscribe({
      next: () => this.carregando.set(false),
      error: err => {
        this.erro.set(mensagemErro(err));
        this.carregando.set(false);
      },
    });
  }
}
