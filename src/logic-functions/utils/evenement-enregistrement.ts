import {
  type DatabaseEventPayload,
  type ObjectRecordCreateEvent,
} from 'twenty-sdk/define';

// Les déclencheurs de dénormalisation écoutent le joker `objet.*`, qui couvre la création
// comme la mise à jour: réaffecter un client à un autre conseiller est une mise à jour, et
// c'est précisément le cas qui doit reposer le périmètre. Seul `properties.after` est lu,
// forme commune aux deux événements.
export type EvenementEnregistrement<T> = DatabaseEventPayload<
  ObjectRecordCreateEvent<T>
>;
