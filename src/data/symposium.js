// Where registrations are sent: the web app address of the Google Sheet script in docs/registration-sheet.gs.
// Set VITE_REGISTRATION_ENDPOINT in a .env file (or in the hosting settings). While it is empty,
// the form shows that registration has not opened yet.
export const REGISTRATION_ENDPOINT = import.meta.env.VITE_REGISTRATION_ENDPOINT ?? ''

export const symposium = {
    date: '23 December 2026',
    weekday: 'Wednesday',
    // midnight in India at the start and end of the day
    starts: Date.parse('2026-12-23T00:00:00+05:30'),
    ends: Date.parse('2026-12-24T00:00:00+05:30'),
    venue: 'SSN College of Engineering, Kalavakkam',
    contact: 'mhs@ssn.edu.in'
}

export const events = [
    {
        id: 'integration-bee',
        name: 'Integration Bee',
        symbol: '∫',
        team: false,
        tags: ['Individual', 'Knockout', 'No calculators'],
        about: 'Individual knockout calculus competition where participants race against the clock to solve definite and indefinite integrals; fastest accurate solvers advance to final head-to-head rounds. Calculators are not allowed.',
        examples: [
            ['Heidelberg Integration Bee', 'https://www.dpg-physik.de/vereinigungen/fachuebergreifend/ak/akjdpg/regional/rg-heidelberg/heidelberg-integration-bee'],
            ['MIT Integration Bee', 'https://math.mit.edu/~yyao1/integrationbee.html']
        ]
    },
    {
        id: 'ramanujan',
        name: 'Ramanujan Problem Solving Competition',
        symbol: '∑',
        team: false,
        tags: ['Individual', '1.5 hours', '3 questions · 50 marks', 'Calculators allowed'],
        about: 'Individual 1.5-hour, 3-question (50-mark) written examination modeled after the Cambridge STEP exam, testing deep multi-step proof and analytical problem-solving. Calculators are allowed.'
    },
    {
        id: 'treasure-hunt',
        name: 'Treasure Hunt',
        symbol: 'φ',
        team: true,
        tags: ['Teams of 2–3', 'Campus-wide'],
        about: 'Campus-wide team race (teams of 2–3) where solving mathematical riddles and ciphers unlocks sequential location clues; fastest team to decode the final checkpoint wins.'
    },
    {
        id: 'connexions',
        name: 'Connexions',
        symbol: '∞',
        team: true,
        tags: ['Team game', 'Visual & lateral thinking'],
        about: 'Fast-paced visual and lateral-thinking team game where players deduce the hidden mathematical concept, theorem, or personality linking a set of image and word clues.'
    },
    {
        id: 'digital',
        name: 'Mystery Digital Event',
        symbol: 'λ',
        team: false,
        tags: ['Online / software-based', 'No external AI tools'],
        about: 'Interactive online or software-based mathematical challenge involving algorithmic logic, code-breaking, or real-time puzzle solving; event mechanics are revealed at the start, and external AI tools are prohibited.'
    }
]
