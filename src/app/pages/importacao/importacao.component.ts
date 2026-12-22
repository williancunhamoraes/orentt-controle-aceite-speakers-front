import { Component, Input, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import * as XLSX from 'xlsx';
import { mensagemErro } from '../../core/api-erro';
import { ParticipanteRequest } from '../../models/participante.model';
import { EventosService } from '../../services/eventos.service';
import { ParticipantesService } from '../../services/participantes.service';
import { vazioParaNull } from '../../utils/datas';

const COLUNAS = [
  'nome', 'crm', 'empresa', 'email', 'telefone', 'cpf', 'dataNascimento', 'especialidade', 'cidade', 'uf',
  'confirmado', 'viagem', 'companhia', 'numeroVoo', 'origem', 'destino', 'idaDataHora', 'voltaDataHora',
] as const;

@Component({
  selector: 'app-importacao',
  standalone: true,
  templateUrl: './importacao.component.html',
  styleUrl: './importacao.component.scss',
})
export class ImportacaoComponent {
  private readonly service = inject(ParticipantesService);
  readonly eventos = inject(EventosService);
  private readonly router = inject(Router);

  readonly eventoId = signal(0);
  readonly arquivo = signal<string | null>(null);
  readonly previa = signal<ParticipanteRequest[]>([]);
  readonly erro = signal<string | null>(null);
  readonly enviando = signal(false);

  @Input()
  set id(valor: string) {
    this.eventoId.set(Number(valor));
    this.eventos.atualId.set(Number(valor));
  }

  async selecionarArquivo(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.erro.set(null);
    this.previa.set([]);
    this.arquivo.set(file?.name ?? null);
    if (!file) return;

    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const linhas = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      const participantes = linhas.map(l => this.converter(l)).filter(p => p.nome);

      if (!participantes.length) {
        this.erro.set('Nenhum participante encontrado. Verifique se a planilha segue o modelo (coluna "nome" obrigatória).');
      }
      this.previa.set(participantes);
    } catch {
      this.erro.set('Não foi possível ler o arquivo. Use um .xlsx ou .csv no formato do modelo.');
    }
    input.value = '';
  }

  importar(): void {
    this.enviando.set(true);
    this.erro.set(null);
    this.service.criarLote(this.eventoId(), this.previa()).subscribe({
      next: () => this.router.navigate(['/eventos', this.eventoId()]),
      error: err => {
        this.erro.set(mensagemErro(err, 'Não foi possível importar a planilha.'));
        this.enviando.set(false);
      },
    });
  }

  cancelar(): void {
    this.previa.set([]);
    this.arquivo.set(null);
    this.erro.set(null);
  }

  baixarModelo(): void {
    const exemplo = {
      nome: 'Maria da Silva', crm: '123456-SP', empresa: 'Hospital Albert Einstein', email: 'maria@email.com', telefone: '(11) 99999-0000',
      cpf: '000.000.000-00', dataNascimento: '1985-05-20', especialidade: 'Oncologia', cidade: 'São Paulo',
      uf: 'SP', confirmado: 'Sim', viagem: 'Sim', companhia: 'LATAM', numeroVoo: 'LA1234',
      origem: 'GRU - São Paulo', destino: 'GIG - Rio de Janeiro', idaDataHora: '2027-03-10 08:30',
      voltaDataHora: '2027-03-12 19:45',
    };
    const sheet = XLSX.utils.json_to_sheet([exemplo], { header: [...COLUNAS] });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'Participantes');
    XLSX.writeFile(workbook, 'modelo-participantes.xlsx');
  }

  private converter(linha: Record<string, unknown>): ParticipanteRequest {
    const valores = new Map(Object.entries(linha).map(([k, v]) => [k.trim().toLowerCase(), v]));
    const txt = (col: string) => this.texto(valores.get(col.toLowerCase()));
    const opt = (col: string) => vazioParaNull(txt(col));
    const viagem = this.booleano(txt('viagem'));
    const uf = opt('uf');

    return {
      nome: txt('nome'),
      crm: opt('crm'),
      empresa: opt('empresa'),
      email: opt('email'),
      telefone: opt('telefone'),
      cpf: opt('cpf'),
      dataNascimento: this.data(txt('dataNascimento')),
      especialidade: opt('especialidade'),
      cidade: opt('cidade'),
      uf: uf ? uf.toUpperCase().substring(0, 2) : null,
      confirmado: this.booleano(txt('confirmado')),
      viagem,
      voo: viagem
        ? {
            companhia: opt('companhia'),
            numeroVoo: opt('numeroVoo'),
            origem: opt('origem'),
            destino: opt('destino'),
            idaDataHora: this.dataHora(txt('idaDataHora')),
            voltaDataHora: this.dataHora(txt('voltaDataHora')),
          }
        : null,
    };
  }

  /** Aceita AAAA-MM-DD ou DD/MM/AAAA; qualquer outro formato vira null para não rejeitar o lote inteiro. */
  private data(valor: string): string | null {
    const iso = valor.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
    const br = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    return br ? `${br[3]}-${br[2]}-${br[1]}` : null;
  }

  private dataHora(valor: string): string | null {
    const d = this.data(valor);
    if (!d) return null;
    const hora = valor.match(/(\d{2}):(\d{2})/);
    return `${d}T${hora ? `${hora[1]}:${hora[2]}` : '00:00'}`;
  }

  private texto(valor: unknown): string {
    if (valor instanceof Date) {
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${valor.getFullYear()}-${pad(valor.getMonth() + 1)}-${pad(valor.getDate())}T${pad(valor.getHours())}:${pad(valor.getMinutes())}`;
    }
    return String(valor ?? '').trim();
  }

  private booleano(valor: string): boolean {
    return ['sim', 's', 'true', '1', 'x', 'yes'].includes(valor.toLowerCase());
  }
}
