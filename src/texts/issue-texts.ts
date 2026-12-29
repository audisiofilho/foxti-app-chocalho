// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { MissingAnswer } from '@/domain/registration/event-form';
import type { RegistrationIssueCode } from '@/domain/registration/registration-issue';

/** O que há de errado com o registro e o que fazer. */
export function issueText(code: RegistrationIssueCode, name: string): string {
  switch (code) {
    case 'future':
      return 'Esse dia ainda não chegou. Escolha hoje ou um dia que já passou.';
    case 'beforeBirth':
      return `${name} ainda não tinha nascido nesse dia. Confira a data ou o cadastro.`;
    case 'leftHerd':
      return `${name} já tinha saído do rebanho nesse dia. Confira a data.`;
    case 'notMilking':
      return `${name} já estava seca nesse dia. Confira se é ela mesmo.`;
    case 'alreadyWeaned':
      return `${name} já foi desmamada.`;
    case 'tooYoungToBreed':
      return `${name} tinha menos de 12 meses nesse dia. Confira se é ela mesmo.`;
    case 'calvingTooSoon':
      return `É cedo demais para ${name} parir. Confira a vaca e a data.`;
    case 'stillResting':
      return `${name} ainda está no descanso depois do parto. O costume é esperar.`;
    case 'alreadyPregnant':
      return `${name} está prenhe no caderno. Se perdeu a cria, anote primeiro o toque como vazia.`;
    case 'outsideBrucellosisAge':
      return 'A vacina de brucelose é para fêmea de 3 a 8 meses. Confira a idade.';
  }
}

export function missingAnswerText(answer: MissingAnswer): string {
  switch (answer) {
    case 'checkResult':
      return 'Diga se ela está prenhe ou vazia.';
    case 'calfSex':
      return 'Diga se a cria é fêmea ou macho.';
    case 'vaccineName':
      return 'Escreva o nome da vacina.';
    case 'withdrawalDays':
      return 'Diga os dias de carência. Está na bula. Se não tem, escolha "Não tem".';
  }
}
