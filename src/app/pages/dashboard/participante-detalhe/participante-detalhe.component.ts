import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Participante } from '../../../models/participante.model';
import { formatarData, formatarDataHora } from '../../../utils/datas';
import { whatsappUrl } from '../../../utils/whatsapp';

@Component({
  selector: 'app-participante-detalhe',
  standalone: true,
  templateUrl: './participante-detalhe.component.html',
  styleUrl: './participante-detalhe.component.scss',
})
export class ParticipanteDetalheComponent {
  @Input({ required: true }) participante!: Participante;
  /** Viewer: esconde a confirmação de presença e a remoção. */
  @Input() somenteLeitura = false;
  @Output() fechar = new EventEmitter<void>();
  @Output() confirmar = new EventEmitter<boolean>();
  @Output() remover = new EventEmitter<void>();

  readonly whatsapp = whatsappUrl;
  readonly data = formatarData;
  readonly dataHora = formatarDataHora;
}
