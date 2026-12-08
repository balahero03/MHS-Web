// Shared by the website and the registration API (api/), so the form and the server check the same rules.
// Keep this file free of browser-only code.

export const symposium = {
    date: '23 December 2026',
    weekday: 'Wednesday',
    // midnight in India at the start and end of the day
    starts: Date.parse('2026-12-23T00:00:00+05:30'),
    ends: Date.parse('2026-12-24T00:00:00+05:30'),
    // online registration stops at the end of the last date, 23 December (form and server both check it)
    registrationCloses: Date.parse('2026-12-24T00:00:00+05:30'),
    presenter: 'Department of Mathematics',
    venue: 'Sri Sivasubramaniya Nadar College of Engineering & Shiv Nadar University, Chennai',
    prizes: '₹50,000',
    fee: 150, // rupees, per team
    teamSize: [2, 3],
    payment: 'https://axisbpayments.razorpay.com/maths2026',
    contacts: [
        ['Udhaya Manikandan', '+91 63814 41633'],
        ['Yogesh Vaduganathan', '+91 84387 28288'],
        ['Vishwa Sivamurugan', '+91 73052 04599']
    ]
}

// uploads: ID cards and the payment receipt
export const uploads = {
    types: '.jpg,.jpeg,.png,.pdf',
    mime: { 'image/jpeg': 'jpg', 'image/png': 'png', 'application/pdf': 'pdf' },
    maxBytes: 5 * 1024 * 1024
}

export const YEARS = ['1st year', '2nd year', '3rd year', '4th year', 'Postgraduate', 'Other']

// a team picks up to this many of the 'choice' events; the 'open' events are open to every team
export const CHOICE_LIMIT = 2

export const events = [
    {
        id: 'integration-bee',
        group: 'choice',
        name: 'Integration Bee',
        symbol: '∫',
        tags: ['Team of 2–3', 'Knockout', 'No calculators'],
        about: 'Team knockout calculus competition where teams race against the clock to solve definite and indefinite integrals; the fastest accurate teams advance to the final head-to-head rounds. Calculators are not allowed.',
        examples: [
            ['Heidelberg Integration Bee', 'https://www.dpg-physik.de/vereinigungen/fachuebergreifend/ak/akjdpg/regional/rg-heidelberg/heidelberg-integration-bee'],
            ['MIT Integration Bee', 'https://math.mit.edu/~yyao1/integrationbee.html']
        ]
    },
    {
        id: 'ramanujan',
        group: 'choice',
        name: 'Ramanujan Problem Solving Competition',
        symbol: '∑',
        tags: ['Team of 2–3', '1.5 hours', '3 questions · 50 marks', 'Calculators allowed'],
        about: 'A 1.5-hour, 3-question (50-mark) written paper solved as a team, modelled on the Cambridge STEP exam and testing deep multi-step proof and analytical problem-solving. Calculators are allowed.'
    },
    {
        id: 'treasure-hunt',
        group: 'open',
        name: 'Treasure Hunt',
        symbol: 'φ',
        tags: ['Team of 2–3', 'Campus-wide'],
        about: 'Campus-wide team race where solving mathematical riddles and ciphers unlocks sequential location clues; the fastest team to decode the final checkpoint wins.'
    },
    {
        id: 'connexions',
        group: 'choice',
        name: 'Connexions',
        symbol: '∞',
        tags: ['Team of 2–3', 'Visual & lateral thinking'],
        about: 'Fast-paced visual and lateral-thinking team game where players deduce the hidden mathematical concept, theorem, or personality linking a set of image and word clues.'
    },
    {
        id: 'digital',
        group: 'open',
        name: 'Mystery Digital Event',
        symbol: 'λ',
        tags: ['Team of 2–3', 'Online / software-based', 'No external AI tools'],
        about: 'Team challenge played online or on software, involving algorithmic logic, code-breaking or real-time puzzle solving; the mechanics are revealed at the start, and external AI tools are prohibited.'
    }
]

export const instructions = [
    'Registration is mandatory to attend the event.',
    'The event is open to undergraduate B.E. / B.Tech. and B.A. / B.Sc. students from any college or university. Postgraduate and other graduate students are not eligible.',
    'Every event is a team event. A team has 2 or 3 members, all from the same college, and one registration covers the whole team.',
    'Enter a team name and the details of every member, and upload a photo of each member’s college ID card.',
    'Each team may take part in up to two of: Integration Bee, Ramanujan Problem Solving Competition and Connexions. Treasure Hunt and the Mystery Digital Event are open to every team.',
    'Changes to team members after registration are allowed only with prior approval from the organisers.',
    'The registration fee is ₹150 per team, paid on the college payment page. Fees once paid are non-refundable and non-transferable.',
    'Please review all details carefully before submitting.',
    'Last date for registration: 23 December 2026. Registration may close early if the maximum number of teams is reached.',
    'All participants must carry a valid college ID card.',
    'Participants must report by 8:15 am on 23 December 2026 at the Mini Auditorium.',
    'Travel and accommodation are not provided. Refreshments will be provided.',
    'Save or screenshot the payment confirmation or receipt, and upload it with your Razorpay payment ID when you register.'
]

// ── Core committee, shown on /nmd26 after the events ──
// Photos live in public/nmd26/committee/<photo>.jpg, all cropped to the same 4:5 portrait (600 × 750).
// Groups and people show in this order. `row` puts groups side by side: row 1 the overall heads (3 cards),
// row 2 MMOP · LIT · CCP (5 cards), row 3 CREC · FAH (5 cards).
export const committee = [
    {
        row: 1,
        name: 'Leadership',
        full: 'Overall Symposium Heads',
        people: [
            { name: 'Udhaya Manikandan', role: 'Overall Symposium Head', study: 'III B.Tech CSE (IoT)', college: 'SNU', photo: 'udhaya', linkedin: 'https://www.linkedin.com/in/connectwithudhayamanikandan' },
            { name: 'Vishwa Sivamurugan', role: 'Overall Symposium Head', study: 'III B.E BME', college: 'SSN', photo: 'vishwa', linkedin: 'https://www.linkedin.com/in/vishwa-siva/' },
            { name: 'Yogesh Vaduganathan T', role: 'Overall Symposium Head', study: 'III B.E BME', college: 'SSN', photo: 'yogesh', linkedin: 'https://www.linkedin.com/in/yogesh-vaduganathan-24a52a32a' }
        ]
    },
    {
        row: 2,
        code: 'MMOP',
        name: 'Outreach',
        full: 'Marketing, Media, Outreach & PR',
        people: [
            { name: 'Syed Mohamed Fazil Hussain S', role: 'Committee Head', study: 'III B.Tech CSE (IoT)', college: 'SNU', photo: 'faazil', linkedin: 'https://www.linkedin.com/in/syed-mohamed-fazil-hussain-s/' },
            { name: 'Yuva Sriram', role: 'Committee Head', study: 'III B.E BME', college: 'SSN', photo: 'yuva', linkedin: 'https://www.linkedin.com/in/yuva-sriram' }
        ]
    },
    {
        row: 2,
        featured: true, // a larger card, the centrepiece of row 2
        code: 'LIT',
        name: 'Infrastructure',
        full: 'Logistics, Infrastructure & Technical',
        people: [
            { name: 'Balamuthukrishnan B', role: 'Committee Head', study: 'III B.Tech IT', college: 'SSN', photo: 'bala', linkedin: 'https://www.linkedin.com/in/bala-muthu-krishnan' }
        ]
    },
    {
        row: 2,
        code: 'CCP',
        name: 'Programming',
        full: 'Content, Curation & Programme',
        people: [
            { name: 'Oviya T S', role: 'Committee Head', study: 'III B.Tech IT', college: 'SSN', photo: 'oviya', linkedin: 'https://www.linkedin.com/in/oviya-t-s-147b52329/' },
            { name: 'Rithik Kumaran K', role: 'Committee Head', study: 'III B.Tech CSE (IoT)', college: 'SNU', photo: 'rithik', linkedin: 'https://www.linkedin.com/in/rithikkumarank' }
        ]
    },
    {
        row: 3,
        code: 'CREC',
        name: 'Operations',
        full: 'Creativity, Registration, Engagement & Coordination',
        people: [
            { name: 'Lakshaa M S', role: 'Committee Head', study: 'III B.E BME', college: 'SSN', photo: 'lakshaa', linkedin: 'https://www.linkedin.com/in/lakshaa-m-s' },
            { name: 'Smrithi S', role: 'Committee Head', study: 'III B.E BME', college: 'SSN', photo: 'smrithi', linkedin: 'https://www.linkedin.com/in/smrithi-s-41968b389' },
            { name: 'Sandya B Rajan', role: 'Committee Head', study: 'III B.E Civil', college: 'SSN', photo: 'sandya', linkedin: 'https://www.linkedin.com/in/sandyabrajan' }
        ]
    },
    {
        row: 3,
        code: 'FAH',
        name: 'Administration',
        full: 'Food, Administration & Hospitality',
        people: [
            { name: 'Ganesh Macherla', role: 'Committee Head', study: 'III B.Tech CSE (IoT)', college: 'SNU', photo: 'ganesh', linkedin: 'https://www.linkedin.com/in/ganesh-macherla/' },
            { name: 'Nethraa P', role: 'Committee Head', study: 'III B.Tech CSE (IoT)', college: 'SNU', photo: 'nethraa', linkedin: 'https://www.linkedin.com/in/nethraa-p-4a1405334' }
        ]
    }
]
