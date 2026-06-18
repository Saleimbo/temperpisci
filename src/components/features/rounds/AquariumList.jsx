import { AquariumListItem } from './AquariumListItem'
export function AquariumList({ grouped, onSelectAquarium }) {
  return (
    <div className="space-y-4">
      {grouped.map(({ zone, items }) => (
        <div key={zone.id}>
          <div className="sticky top-0 z-10 bg-bg/90 backdrop-blur-sm py-1 mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary">{zone.name}</h3>
          </div>
          <div className="space-y-2">
            {items.map((aquarium) => (
              <AquariumListItem key={aquarium.id} aquarium={aquarium}
                index={aquarium._globalIndex} onClick={onSelectAquarium} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
