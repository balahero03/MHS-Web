import React from 'react'
import { motion as Motion } from 'framer-motion'
import { Linkedin } from 'lucide-react'
import { committee } from '../../data/symposium'

// names up to this many characters shrink to stay on one line; longer ones wrap
const FIT = 22
// a trailing initial ("Vaduganathan T") never ends up alone on the next line
const keepInitial = (name) => name.replace(/ (\S)$/, '\u00a0$1')

// One template for everyone: a polaroid written like a textbook theorem.
// "Definition 2.1 (role, vertical)", the name in handwriting, then "Proof." with the course, closed by ∎.
// The photo is black and white until hover or keyboard focus, which also straightens and lifts the card;
// touch screens, which cannot hover, show it in colour.
const Person = ({ person, number, code }) => (
    <li className="nmd-person">
        <span className="nmd-person-tape" aria-hidden="true" />
        <p className="nmd-person-def">
            <b>Definition {number}</b> <i>({person.role}{code ? `, ${code}` : ''})</i>
        </p>
        <div className="nmd-person-photo">
            <img src={`/nmd26/committee/${person.photo}.jpg`} alt="" width="600" height="750" loading="lazy" decoding="async" />
        </div>
        <h4 className={person.name.length <= FIT ? 'nmd-person-fit' : undefined} style={{ '--chars': person.name.length }}>{keepInitial(person.name)}</h4>
        <div className="nmd-person-proof">
            <p><span><b>Proof.</b> {person.study} · {person.college}</span></p>
            <a href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on LinkedIn`}>
                <Linkedin size={14} />
            </a>
            <span className="nmd-person-qed" aria-hidden="true" />
        </div>
    </li>
)

const Committee = () => (
    <section className="nmd-section" aria-labelledby="nmd-committee">
        <Motion.div className="nmd-title" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55 }}>
            <div className="society-eyebrow">The people behind it</div>
            <h2 id="nmd-committee">Core committee</h2>
        </Motion.div>

        {rows.map((groups) => (
            <div key={groups[0].row} className="nmd-team-row">
                {groups.map(({ code, name, full, people, number, featured }) => (
                    <div key={name} className={featured ? 'nmd-team nmd-team-big' : 'nmd-team'} style={{ '--cards': people.length }}>
                        <div className="nmd-team-intro">
                            <h3 className="nmd-team-head">{code ? `${code} · ${name}` : name}</h3>
                            {full && <p className="nmd-team-full">{full}</p>}
                        </div>
                        <ul className="nmd-people">
                            {people.map((person, i) => <Person key={person.photo} person={person} number={`${number}.${i + 1}`} code={code} />)}
                        </ul>
                    </div>
                ))}
            </div>
        ))}
    </section>
)

// groups that share a row sit side by side; definitions are numbered in reading order
const rows = committee.reduce((list, group, g) => {
    const last = list[list.length - 1]
    if (last && last[0].row === group.row) last.push({ ...group, number: g + 1 })
    else list.push([{ ...group, number: g + 1 }])
    return list
}, [])

export default Committee
