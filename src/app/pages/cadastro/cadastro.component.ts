import { Component, Input, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { mensagemErro } from '../../core/api-erro';
import { ParticipanteRequest } from '../../models/participante.model';
import { EventosService } from '../../services/eventos.service';
import { ParticipantesService } from '../../services/participantes.service';
import { vazioParaNull } from '../../utils/datas';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './cadastro.component.html',
  styleUrl: './cadastro.component.scss',
})
export class CadastroComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly service = inject(ParticipantesService);
  readonly eventos = inject(EventosService);
  private readonly router = inject(Router);

  readonly eventoId = signal(0);
  readonly erro = signal<string | null>(null);
  readonly salvando = signal(false);

  readonly ufs = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

  readonly form = this.fb.group({
    nome: ['', Validators.required],
    crm: ['', Validators.required],
    empresa: ['', Validators.required],
    email: ['', Validators.email],
    telefone: [''],
    cpf: [''],
    dataNascimento: [''],
    especialidade: [''],
    cidade: [''],
    uf: [''],
    confirmado: [false],
    viagem: [false],
    voo: this.fb.group({
      companhia: [''],
      numeroVoo: [''],
      origem: [''],
      destino: [''],
      idaDataHora: [''],
      voltaDataHora: [''],
    }),
  });

  @Input()
  set id(valor: string) {
    this.eventoId.set(Number(valor));
    this.eventos.atualId.set(Number(valor));
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const req: ParticipanteRequest = {
      nome: v.nome,
      crm: vazioParaNull(v.crm),
      empresa: vazioParaNull(v.empresa),
      email: vazioParaNull(v.email),
      telefone: vazioParaNull(v.telefone),
      cpf: vazioParaNull(v.cpf),
      dataNascimento: vazioParaNull(v.dataNascimento),
      especialidade: vazioParaNull(v.especialidade),
      cidade: vazioParaNull(v.cidade),
      uf: vazioParaNull(v.uf),
      confirmado: v.confirmado,
      viagem: v.viagem,
      voo: v.viagem
        ? {
            companhia: vazioParaNull(v.voo.companhia),
            numeroVoo: vazioParaNull(v.voo.numeroVoo),
            origem: vazioParaNull(v.voo.origem),
            destino: vazioParaNull(v.voo.destino),
            idaDataHora: vazioParaNull(v.voo.idaDataHora),
            voltaDataHora: vazioParaNull(v.voo.voltaDataHora),
          }
        : null,
    };

    this.salvando.set(true);
    this.erro.set(null);
    this.service.criar(this.eventoId(), req).subscribe({
      next: () => this.router.navigate(['/eventos', this.eventoId()]),
      error: err => {
        this.erro.set(mensagemErro(err));
        this.salvando.set(false);
      },
    });
  }

  limpar(): void {
    this.form.reset();
  }
}
