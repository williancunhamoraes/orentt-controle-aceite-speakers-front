import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { mensagemErro } from '../../core/api-erro';
import { Evento } from '../../models/evento.model';
import { Viewer } from '../../models/viewer.model';
import { EventosService } from '../../services/eventos.service';
import { ViewersService } from '../../services/viewers.service';
import { ConfirmService } from '../../shared/confirm/confirm.service';
import { formatarData, hojeIso } from '../../utils/datas';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-acessos',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './acessos.component.html',
  styleUrl: './acessos.component.scss',
})
export class AcessosComponent {
  private readonly service = inject(ViewersService);
  readonly eventos = inject(EventosService);
  private readonly confirmacao = inject(ConfirmService);

  readonly viewers = signal<Viewer[]>([]);
  readonly erro = signal<string | null>(null);
  readonly sucesso = signal<string | null>(null);
  readonly enviando = signal(false);
  readonly busca = signal('');
  readonly hoje = hojeIso();
  readonly data = formatarData;
  readonly senhaPadrao = environment.senhaPadrao;

  // Cadastro
  readonly selecionados = signal<Set<number>>(new Set());
  readonly form = inject(FormBuilder).nonNullable.group({
    nome: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    expiraEm: ['', Validators.required],
  });

  // Edição (painel lateral)
  readonly editandoId = signal<number | null>(null);
  readonly editando = computed(() => this.viewers().find(v => v.id === this.editandoId()) ?? null);
  readonly nomeEdicao = signal('');
  readonly novosEventos = signal<Set<number>>(new Set());
  readonly novaExpiracao = signal('');
  readonly erroEdicao = signal<string | null>(null);
  readonly eventosDisponiveis = computed<Evento[]>(() => {
    const v = this.editando();
    if (!v) return [];
    const jaTem = new Set(v.acessos.map(a => a.eventoId));
    return this.eventos.lista().filter(e => !jaTem.has(e.id));
  });

  readonly filtrados = computed(() => {
    const termo = this.busca().trim().toLowerCase();
    if (!termo) return this.viewers();
    return this.viewers().filter(
      v =>
        v.nome.toLowerCase().includes(termo) ||
        v.email.toLowerCase().includes(termo) ||
        v.acessos.some(a => a.eventoNome.toLowerCase().includes(termo)),
    );
  });

  constructor() {
    this.carregar();
  }

  alternar(conjunto: typeof this.selecionados, id: number): void {
    if (conjunto === this.selecionados) this.erro.set(null);
    else this.erroEdicao.set(null);
    conjunto.update(s => {
      const novo = new Set(s);
      novo.has(id) ? novo.delete(id) : novo.add(id);
      return novo;
    });
  }

  selecionarTodos(): void {
    const todos = this.eventos.lista().map(e => e.id);
    this.selecionados.set(this.selecionados().size === todos.length ? new Set() : new Set(todos));
  }

  async criar(): Promise<void> {
    if (this.form.invalid || !this.selecionados().size) {
      this.form.markAllAsTouched();
      if (!this.selecionados().size) this.erro.set('Selecione ao menos um evento para o viewer.');
      return;
    }
    const v = this.form.getRawValue();
    const ok = await this.confirmacao.perguntar({
      titulo: 'Criar viewer',
      mensagem: `Criar o viewer ${v.email} com acesso, até ${formatarData(v.expiraEm)}, a:`,
      itens: this.nomesEventos(this.selecionados()),
      aviso: 'A data de expiração não poderá ser alterada depois de salva.',
      confirmarTexto: 'Criar viewer',
    });
    if (!ok) return;

    this.enviando.set(true);
    this.limparMensagens();
    this.service.criar({ ...v, eventoIds: [...this.selecionados()] }).subscribe({
      next: criado => {
        this.sucesso.set(`Viewer criado. Login: ${criado.email} | senha inicial: ${environment.senhaPadrao}`);
        this.form.reset();
        this.selecionados.set(new Set());
        this.enviando.set(false);
        this.viewers.update(l => [...l, criado].sort((a, b) => a.nome.localeCompare(b.nome)));
      },
      error: err => {
        this.erro.set(mensagemErro(err));
        this.enviando.set(false);
      },
    });
  }

  abrirEdicao(v: Viewer): void {
    this.editandoId.set(v.id);
    this.nomeEdicao.set(v.nome);
    this.novosEventos.set(new Set());
    this.novaExpiracao.set('');
    this.erroEdicao.set(null);
  }

  fecharEdicao(): void {
    this.editandoId.set(null);
  }

  salvarNome(v: Viewer): void {
    const nome = this.nomeEdicao().trim();
    if (!nome || nome === v.nome) return;
    this.service.atualizarNome(v.id, nome).subscribe({
      next: atualizado => this.substituir(atualizado),
      error: err => this.erroEdicao.set(mensagemErro(err)),
    });
  }

  async adicionarEventos(v: Viewer): Promise<void> {
    if (!this.novosEventos().size || !this.novaExpiracao()) {
      this.erroEdicao.set('Selecione os eventos e a data de expiração.');
      return;
    }
    const ok = await this.confirmacao.perguntar({
      titulo: 'Liberar eventos',
      mensagem: `Liberar para ${v.email}, até ${formatarData(this.novaExpiracao())}:`,
      itens: this.nomesEventos(this.novosEventos()),
      aviso: 'A data de expiração não poderá ser alterada depois de salva.',
      confirmarTexto: 'Liberar',
    });
    if (!ok) return;
    this.erroEdicao.set(null);
    this.service.adicionarAcessos(v.id, { expiraEm: this.novaExpiracao(), eventoIds: [...this.novosEventos()] }).subscribe({
      next: atualizado => {
        this.substituir(atualizado);
        this.novosEventos.set(new Set());
        this.novaExpiracao.set('');
        this.sucesso.set(`Eventos liberados para ${v.email}.`);
      },
      error: err => this.erroEdicao.set(mensagemErro(err)),
    });
  }

  async revogar(v: Viewer, acessoId: number, eventoNome: string): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Revogar acesso',
      mensagem: `Revogar o acesso de ${v.email} ao evento "${eventoNome}"?`,
      aviso: 'Para liberar de novo será necessário informar uma nova data de expiração.',
      confirmarTexto: 'Revogar',
      perigo: true,
    });
    if (!ok) return;
    this.limparMensagens();
    this.service.revogar(v.id, acessoId).subscribe({
      next: atualizado => {
        this.substituir(atualizado);
        this.sucesso.set(`Acesso de ${v.email} ao evento "${eventoNome}" revogado.`);
      },
      error: err => this.erroEdicao.set(mensagemErro(err)),
    });
  }

  async reenviarSenha(v: Viewer): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Redefinir senha',
      mensagem: `Redefinir a senha de ${v.email} para a senha padrão? A senha atual deixará de funcionar.`,
      confirmarTexto: 'Redefinir',
    });
    if (!ok) return;
    this.limparMensagens();
    this.service.reenviarSenha(v.id).subscribe({
      next: () => this.sucesso.set(`Senha de ${v.email} redefinida para: ${environment.senhaPadrao}`),
      error: err => this.erro.set(mensagemErro(err)),
    });
  }

  async excluir(v: Viewer): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Excluir viewer',
      mensagem: `Excluir o viewer ${v.email}? Ele perderá o acesso a todos os eventos.`,
      confirmarTexto: 'Excluir',
      perigo: true,
    });
    if (!ok) return;
    this.limparMensagens();
    this.service.excluir(v.id).subscribe({
      next: () => {
        if (this.editandoId() === v.id) this.fecharEdicao();
        this.viewers.update(l => l.filter(x => x.id !== v.id));
        this.sucesso.set(`Viewer ${v.email} excluído.`);
      },
      error: err => this.erro.set(mensagemErro(err)),
    });
  }

  private nomesEventos(ids: Set<number>): string[] {
    return this.eventos.lista().filter(e => ids.has(e.id)).map(e => e.nome);
  }

  private substituir(atualizado: Viewer): void {
    this.viewers.update(l => l.map(x => (x.id === atualizado.id ? atualizado : x)));
  }

  private limparMensagens(): void {
    this.erro.set(null);
    this.sucesso.set(null);
  }

  private carregar(): void {
    this.service.listar().subscribe({
      next: l => this.viewers.set(l),
      error: err => this.erro.set(mensagemErro(err)),
    });
  }
}
