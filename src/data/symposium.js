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

// a team picks exactly this many of the 'choice' events, and exactly one of the 'open' events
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
        ],
        details: {
            brief: 'A competitive mathematics event focused on integration techniques, speed and accuracy. Questions are inspired by problems from reputed universities, testing your understanding of calculus and your problem-solving.',
            rounds: [
                ['Round 1', 'Easy-level integration problems.'],
                ['Round 2', 'Medium-level problems; shortlisted teams advance.'],
                ['Round 3', 'Advanced integration problems among the finalists.']
            ]
        }
    },
    {
        id: 'ramanujan',
        group: 'choice',
        name: 'Ramanujan Problem Solving Competition',
        symbol: '∑',
        tags: ['Team of 2–3', '60 minutes', '3 problems · 50 marks', 'Calculators allowed'],
        about: 'A 60-minute, 3-problem (50-mark) written paper solved as a team, modelled on the Cambridge STEP exam and testing deep multi-step proof and analytical problem-solving. Calculators are allowed.',
        details: {
            brief: 'A challenging problem-solving competition inspired by the Cambridge STEP (Sixth Term Examination Paper). Teams tackle unconventional, thought-provoking problems that demand mathematical insight, logical reasoning and rigorous problem-solving.',
            rounds: [
                ['Format', 'Three challenging problems to be solved within 60 minutes.'],
                ['Tie-break', 'A final mini-challenge decides the winners, if needed.']
            ],
            difficulty: 'Advanced: the emphasis is on mathematical reasoning rather than routine calculation.'
        }
    },
    {
        // the id stays 'treasure-hunt' so registrations already saved and EVENT_PASSWORD_TREASURE_HUNT keep working
        id: 'treasure-hunt',
        group: 'open',
        name: 'Treasure Hunt',
        registrationFull: true,
        registrationLabel: 'Max registrations reached',
        symbol: 'φ',
        tags: ['Team of 2–3', '50 minutes', 'Five stations', 'Not too mathematical'],
        about: 'A 50-minute team treasure hunt across five stations: build shapes, solve riddles, crack codes, spot number patterns and uncover hidden clues in a movie scene, then solve the Prime Equation to unlock the Eternal Vault.',
        details: {
            brief: 'The year is 12026. Battleworld is under Doctor Doom’s control. Victor Von Doom has stitched together the remains of the multiverse, erased all memory of the old world and hidden the five fragments of the Prime Equation across five different domains. You are the Awakened, the few who still remember what came before. Your mission is to recover all five fragments and unlock the Eternal Vault before Doom’s world becomes permanent. Get ready for a 50-minute treasure hunt packed with challenges! Build shapes, solve riddles, crack codes, spot number patterns and uncover hidden clues in a movie scene. Every station brings you one step closer to restoring the old world.',
            given: [
                ['When & where', '23 December 2026 · Shiv Nadar University Chennai'],
                ['Who can join', 'All registered participants, in teams of 2–3. One slot per team.'],
                ['Duration', '50 minutes, starting from the first clue'],
                ['Slots (IST)', '9:30–10:20 am · 10:50–11:40 am · 11:50 am–12:40 pm · 1:40–2:30 pm'],
                ['You need', 'Basic mathematical knowledge, teamwork and a sharp eye for clues. The fate of the multiverse is in your hands!']
            ],
            stepsLabel: 'Basic rules',
            rounds: [
                ['Stay together', 'Follow the clues in order and stay together as a team.'],
                ['Collect every fragment', 'Get your team card signed at every station and collect all five fragments.'],
                ['Keep it in the team', 'Keep your clues and answers within your team.'],
                ['Unlock the vault', 'Solve the Prime Equation and unlock the Eternal Vault. The fastest team to complete the hunt wins!']
            ]
        }
    },
    {
        id: 'connexions',
        group: 'choice',
        name: 'Connexions',
        symbol: '∞',
        tags: ['Team of 2–3', 'Visual & lateral thinking'],
        about: 'Fast-paced visual and lateral-thinking team game where players deduce the hidden mathematical concept, theorem, or personality linking a set of image and word clues.',
        details: {
            brief: 'A fun visual guessing game: identify mathematical concepts through a series of pictures and clues. Each set of images connects to a mathematical term, theorem, personality or concept that your team must uncover.',
            rounds: [
                ['Format', 'Several sets of visual clues; teams name the mathematical concept that connects each set.'],
                ['Rounds', 'A preliminary round, then a final round for the finalists.']
            ]
        }
    },
    {
        id: 'digital',
        group: 'open',
        name: 'Digital Math Challenge',
        symbol: 'λ',
        tags: ['Team of 2–3', 'Three games', 'Cumulative leaderboard', 'Not too mathematical'],
        about: 'Three games, one leaderboard: Kaun Banega Crorepati, Codenames and Stock Exchange. Scores from all three are added up, and the team with the highest final score wins.',
        details: {
            brief: 'Think you have what it takes to win big? Join us for a fun-filled competition featuring three exciting games! No advanced mathematical knowledge is required: basic maths, logical thinking and a good team strategy are all you need.',
            given: [
                ['Kaun Banega Crorepati', 'Put your general knowledge, quick thinking and basic maths to the test with fun questions, exciting lifelines and a chance to score big!'],
                ['Codenames', 'Decode clues, connect the right words and avoid the wrong picks. Teamwork and a sharp mind are your best bets!'],
                ['Stock Exchange', 'Step into the world of trading! Analyse fictional company trends, make your investments and see if your decisions turn a profit or a loss.']
            ],
            stepsLabel: 'Basic rules',
            rounds: [
                ['Teams', 'Teams must have 2 to 3 members.'],
                ['Leaderboard', 'Scores from all three games are added to a cumulative leaderboard.'],
                ['Winner', 'The team with the highest final score wins.'],
                ['Tie-break', 'A tie-breaker will be conducted if necessary.']
            ]
        }
    }
]

// the keynote speaker (photo from his faculty page)
export const speaker = {
    name: 'Dr. N. Sadagopan',
    role: 'Associate Professor',
    place: 'IIITDM Kancheepuram',
    photo: '/nmd26/speaker/sadagopan.jpg',
    profile: 'https://www.iiitdm.ac.in/people/faculty/sadagopan@iiitdm.ac.in',
    about: 'A theoretical computer scientist who works on graph theory, combinatorics and algorithms. He earned his M.S. and Ph.D. at IIT Madras, has published in journals such as Discrete Mathematics and Discrete Applied Mathematics, and won the Best Paper award at CATS 2011. A much-loved teacher of discrete mathematics, he shares his lecture notes and videos freely online.',
    interests: ['Graph theory', 'Combinatorics', 'Algorithms']
}

export const instructions = [
    'Registration is mandatory to attend the event.',
    'The event is open to undergraduate B.E. / B.Tech. and B.A. / B.Sc. students from any college or university. Postgraduate and other graduate students are not eligible.',
    'Every event is a team event. A team has 2 or 3 members, who may be from different colleges, and one registration covers the whole team.',
    'Enter a team name and the details of every member, including their college, and upload a photo of each member’s college ID card.',
    'Each team must take part in exactly two of: Integration Bee, Ramanujan Problem Solving Competition and Connexions. Every team must also take exactly one of Treasure Hunt and the Digital Math Challenge.',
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
