// Références des enregistrements créés par une route publique. Elles sont dérivées de la
// charge utile et d'elle seule: la référence porte un index unique et sert de clé
// d'idempotence, donc y glisser un horodatage ferait passer deux envois identiques du
// même formulaire pour deux dépôts distincts, ce qui est exactement ce qu'un internaute
// qui double-clique produit.

const FNV_PRIME = 0x01000193;
const OFFSET_HAUT = 0x811c9dc5;
const OFFSET_BAS = 0x9dc5811c;

const empreinte32 = (texte: string, offset: number): string => {
  let empreinte = offset;

  for (let index = 0; index < texte.length; index += 1) {
    empreinte ^= texte.charCodeAt(index);
    empreinte = Math.imul(empreinte, FNV_PRIME);
  }

  return (empreinte >>> 0).toString(16).toUpperCase().padStart(8, '0');
};

// Un numéro ORIAS est saisi avec des espaces, des points ou un préfixe selon l'humeur du
// formulaire d'origine. Il sert de clé de rapprochement avec le référentiel cabinets: sans
// normalisation, le même cabinet arrive deux fois sans jamais être reconnu.
export const normaliserNumeroOrias = (
  valeur: string | null | undefined,
): string | null => {
  if (typeof valeur !== 'string') {
    return null;
  }

  const nettoye = valeur.toUpperCase().replace(/[^0-9A-Z]/g, '');

  return nettoye === '' ? null : nettoye;
};

export const referenceDeterministe = ({
  prefixe,
  parties,
}: {
  prefixe: string;
  parties: readonly (string | null | undefined)[];
}): string => {
  const graine = parties
    .map((partie) => (partie ?? '').trim().toLowerCase())
    .join('|');

  return `${prefixe}-${empreinte32(graine, OFFSET_HAUT)}${empreinte32(
    graine,
    OFFSET_BAS,
  )}`;
};
