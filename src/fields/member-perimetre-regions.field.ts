import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import { MEMBER_PERIMETRE_REGIONS } from 'src/constants/field-ids';
import { REGIONS } from 'src/constants/universal-identifiers';

// Multi-select et non select: c'est ce qui permet à un directeur régional de couvrir
// plusieurs régions. Un prédicat `IS` dont la valeur du membre est une liste se traduit
// en appartenance, ce qui remplace le parcours de hiérarchie que Twenty ne sait pas faire.
//
// Les valeurs doivent rester strictement celles de REGIONS: si une seule valeur portée
// par le membre n'existe pas dans les options du champ ciblé, le serveur ne rejette pas
// le prédicat, il le supprime, et l'utilisateur voit alors tout le workspace.
export default defineField({
  universalIdentifier: MEMBER_PERIMETRE_REGIONS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.MULTI_SELECT,
  name: 'perimetreRegions',
  label: 'Régions du périmètre',
  description:
    "Régions commerciales que cet utilisateur est autorisé à voir. Vide pour un utilisateur sans cloisonnement régional.",
  icon: 'IconMapPin',
  isNullable: true,
  options: buildOptions(MEMBER_PERIMETRE_REGIONS, [...REGIONS]),
});
