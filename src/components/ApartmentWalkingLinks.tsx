import { STATION_TO_HOME_WALKING_URL, STATION_WALK } from '../content/arrival';
import { BEACH_WALKING_URL } from '../content/beachWalk';

export default function ApartmentWalkingLinks() {
  return (
    <div className="mt-4 flex flex-wrap gap-x-6 text-sm font-bold text-indigo-200">
      <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={BEACH_WALKING_URL} target="_blank" rel="noopener noreferrer">Percorso a piedi per la spiaggia</a>
      <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={STATION_TO_HOME_WALKING_URL} target="_blank" rel="noopener noreferrer">Dalla stazione all’appartamento · {STATION_WALK.it.metric}</a>
    </div>
  );
}
