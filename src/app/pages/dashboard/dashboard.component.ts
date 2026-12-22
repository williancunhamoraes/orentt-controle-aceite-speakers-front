import { Component, Input, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { mensagemErro } from '../../core/api-erro';
import { AuthService } from '../../core/auth/auth.service';
import { Evento } from '../../models/evento.model';
import { Participante } from '../../models/participante.model';
import { EventosService } from '../../services/eventos.service';
import { ParticipantesService } from '../../services/participantes.service';
import { ConfirmService } from '../../shared/confirm/confirm.service';
import { formatarData } from '../../utils/datas';
import { whatsappUrl } from '../../utils/whatsapp';
import { ParticipanteDetalheComponent } from './participante-detalhe/participante-detalhe.component';

type Coluna = 'nome' | 'empresa' | 'crm' | 'confirmado';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, RouterLink, ParticipanteDetalheComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
  private readonly eventosService = inject(EventosService);
  private readonly participantesService = inject(ParticipantesService);
  private readonly router = inject(Router);
  private readonly confirmacao = inject(ConfirmService);

  readonly eventoId = signal(0);
  readonly evento = signal<Evento | null>(null);
  readonly participantes = signal<Participante[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);

  readonly busca = signal('');
  // Sem ordenação inicial: mostra na ordem de cadastro.
  readonly coluna = signal<Coluna | null>(null);
  readonly asc = signal(true);
  readonly selecionadoId = signal<number | null>(null);

  readonly whatsapp = whatsappUrl;
  readonly data = formatarData;

  readonly total = computed(() => this.participantes().length);
  readonly confirmados = computed(() => this.participantes().filter(p => p.confirmado).length);

  readonly selecionado = computed(() => {
    const id = this.selecionadoId();
    return id ? this.participantes().find(p => p.id === id) ?? null : null;
  });

  readonly lista = computed(() => {
    const termo = this.busca().trim().toLowerCase();
    const coluna = this.coluna();
    const direcao = this.asc() ? 1 : -1;

    return this.participantes()
      .filter(
        p =>
          !termo ||
          p.nome.toLowerCase().includes(termo) ||
          (p.crm ?? '').toLowerCase().includes(termo) ||
          (p.empresa ?? '').toLowerCase().includes(termo),
      )
      .sort((a, b) => (coluna ? this.comparar(a, b, coluna) * direcao : 0));
  });

  @Input()
  set id(valor: string) {
    const id = Number(valor);
    this.eventoId.set(id);
    this.eventosService.atualId.set(id);
    this.selecionadoId.set(null);
    this.carregar(id);
  }

  ordenar(coluna: Coluna): void {
    if (this.coluna() === coluna) {
      this.asc.update(v => !v);
    } else {
      this.coluna.set(coluna);
      this.asc.set(true);
    }
  }

  selecionar(p: Participante): void {
    this.selecionadoId.set(this.selecionadoId() === p.id ? null : p.id);
  }

  icone(coluna: Coluna): string {
    if (this.coluna() !== coluna) return '↕';
    return this.asc() ? '▲' : '▼';
  }

  confirmar(p: Participante, confirmado: boolean): void {
    this.participantesService.confirmar(this.eventoId(), p.id, confirmado).subscribe({
      next: atualizado => this.participantes.update(l => l.map(x => (x.id === atualizado.id ? atualizado : x))),
      error: err => this.erro.set(mensagemErro(err)),
    });
  }

  async remover(p: Participante): Promise<void> {
    const ok = await this.confirmacao.perguntar({
      titulo: 'Remover participante',
      mensagem: `Remover ${p.nome} deste evento?`,
      confirmarTexto: 'Remover',
      perigo: true,
    });
    if (!ok) return;
    this.participantesService.excluir(this.eventoId(), p.id).subscribe({
      next: () => {
        this.selecionadoId.set(null);
        this.participantes.update(l => l.filter(x => x.id !== p.id));
      },
      error: err => this.erro.set(mensagemErro(err)),
    });
  }

  private carregar(id: number): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.eventosService.buscar(id).subscribe({
      next: e => this.evento.set(e),
      error: err => {
        if (err.status === 403 || err.status === 404) {
          this.router.navigate(['/eventos']);
          return;
        }
        this.erro.set(mensagemErro(err, 'Evento não encontrado ou sem acesso.'));
      },
    });
    this.participantesService.listar(id).subscribe({
      next: l => {
        this.participantes.set(l);
        this.carregando.set(false);
      },
      error: err => {
        this.participantes.set([]);
        this.erro.set(mensagemErro(err, 'Evento não encontrado ou sem acesso.'));
        this.carregando.set(false);
      },
    });
  }

  private comparar(a: Participante, b: Participante, coluna: Coluna): number {
    if (coluna === 'confirmado') {
      return Number(b.confirmado) - Number(a.confirmado) || a.nome.localeCompare(b.nome, 'pt-BR');
    }
    return (a[coluna] ?? '').localeCompare(b[coluna] ?? '', 'pt-BR', { numeric: true });
  }
}
