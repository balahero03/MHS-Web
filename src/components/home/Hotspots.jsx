import React from 'react'
import { ART_W, spots } from './stage'

// invisible buttons laid over parts of the artwork
const Hotspots = ({ stage, active, onSelect }) => Object.entries(spots).map(([id, { box: [x, y, w, h], label }]) => {
    const scale = stage.art.width / ART_W
    return (
        <button
            key={id}
            type="button"
            className={`mh-spot mh-spot-${id}`}
            style={{ left: stage.art.left + x * scale, top: stage.art.top + y * scale, width: w * scale, height: h * scale }}
            onClick={() => onSelect(id)}
            aria-label={label}
            aria-expanded={id === 'pi' ? active === 'pi' : undefined}
        >
            {id === 'portal' && <span>Step inside</span>}
        </button>
    )
})

export default Hotspots
