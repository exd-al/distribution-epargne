import {
  RowLevelPermissionPredicateOperand,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-sdk/define';

// Le champ `id` du membre connecté: c'est lui qu'un prédicat "cette relation vaut moi"
// injecte au moment de la requête.
const MEMBRE_COURANT =
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.fields.id
    .universalIdentifier;

// Les prédicats de cloisonnement voyagent dans le manifeste depuis le SDK 2.25: ils sont
// donc versionnés avec le code et rejoués à chaque installation, là où `configure-rls.ts`
// devait être lancé à la main après coup et s'oubliait.
//
// Deux formes seulement:
//   - relationnelle, "ce champ relation vaut le membre connecté", pour un portefeuille
//     nominatif (inspecteur, partenaire);
//   - scalaire, "ce champ vaut le code porté par le membre connecté", pour un périmètre
//     (région, agence, matricule). C'est ce qui remplace le parcours de hiérarchie, que
//     les prédicats ne savent pas faire: chaque ligne porte son périmètre en dur.
//
// Piège à connaître avant d'en écrire un: si la valeur côté membre est absente, vide, ou
// contient une option inconnue du champ ciblé, le serveur ne rejette pas le prédicat, il
// le retire. Le mode de défaillance est donc ouvert. Le cron `verifier-perimetres` existe
// pour cette raison.

// Dérivés de l'identifiant du rôle porteur, comme les options le sont de leur champ.
// Le troisième groupe distingue les prédicats (`4000-8000`) des groupes (`4000-9000`)
// pour qu'un prédicat et un groupe de même rang ne partagent jamais d'identifiant.
const identifiantDerive = (
  roleUniversalIdentifier: string,
  variante: string,
  sequence: number,
) =>
  `ca1acf0c-${roleUniversalIdentifier.slice(-4)}-4000-${variante}-${sequence
    .toString()
    .padStart(12, '0')}`;

export const identifiantPredicat = (
  roleUniversalIdentifier: string,
  sequence: number,
) => identifiantDerive(roleUniversalIdentifier, '8000', sequence);

export const identifiantGroupePredicats = (
  roleUniversalIdentifier: string,
  sequence: number,
) => identifiantDerive(roleUniversalIdentifier, '9000', sequence);

export const predicatMembreCourant = ({
  universalIdentifier,
  objectUniversalIdentifier,
  fieldUniversalIdentifier,
  predicateGroupUniversalIdentifier,
  position,
}: {
  universalIdentifier: string;
  objectUniversalIdentifier: string;
  fieldUniversalIdentifier: string;
  predicateGroupUniversalIdentifier?: string;
  position?: number;
}) => ({
  universalIdentifier,
  objectUniversalIdentifier,
  fieldUniversalIdentifier,
  operand: RowLevelPermissionPredicateOperand.IS,
  workspaceMemberFieldUniversalIdentifier: MEMBRE_COURANT,
  ...(predicateGroupUniversalIdentifier === undefined
    ? {}
    : { predicateGroupUniversalIdentifier }),
  ...(position === undefined ? {} : { position }),
});

export const predicatPerimetre = ({
  universalIdentifier,
  objectUniversalIdentifier,
  fieldUniversalIdentifier,
  perimetreFieldUniversalIdentifier,
  predicateGroupUniversalIdentifier,
  position,
}: {
  universalIdentifier: string;
  objectUniversalIdentifier: string;
  fieldUniversalIdentifier: string;
  perimetreFieldUniversalIdentifier: string;
  predicateGroupUniversalIdentifier?: string;
  position?: number;
}) => ({
  universalIdentifier,
  objectUniversalIdentifier,
  fieldUniversalIdentifier,
  operand: RowLevelPermissionPredicateOperand.IS,
  workspaceMemberFieldUniversalIdentifier: perimetreFieldUniversalIdentifier,
  ...(predicateGroupUniversalIdentifier === undefined
    ? {}
    : { predicateGroupUniversalIdentifier }),
  ...(position === undefined ? {} : { position }),
});
