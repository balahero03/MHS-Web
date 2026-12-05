import React from 'react'
import { motion as Motion } from 'framer-motion'
import { GraduationCap, Mail, Lock } from 'lucide-react'

const faculty = {
    name: "Dr. I. Jayakaran Amalraj",
    role: "Faculty In-Charge",
    designation: "Head of Department, Mathematics",
    qualifications: "M.Sc., M.Phil., Ph.D.",
    bio: "Dr. I. Jayakaran Amalraj is the Head of the Department of Mathematics at SSN College of Engineering, with over 28 years of teaching experience. He is dedicated to helping students deeply understand mathematical concepts rather than simply complete coursework. As Faculty In-Charge of the Mathematics Honor Society (MHS), he actively supports student-led initiatives and fosters a culture of academic rigor, curiosity, and integrity.",
    photo: "/images-club_members/ijk-sir-img.jpeg",
    scholar: "https://scholar.google.com/citations?user=Jz7fgBcAAAAJ&hl=en",
    email: "jayakarana@ssn.edu.in"
}

const connectWithMhs = [
    {
        title: 'About the Institution',
        content: 'SSN College of Engineering is a premier institute of higher education, known for its academic excellence, vibrant campus life, and focus on holistic student development.',
    },
    {
        title: 'Department of Mathematics',
        content: 'The Department of Mathematics at SSNCE offers a rigorous curriculum designed to build strong analytical and problem-solving skills, preparing students for both academic research and industry applications.',
    },
    {
        title: 'Contact & Location',
        content: 'We are located at the SSN College of Engineering campus, Rajiv Gandhi Salai (OMR), Kalavakkam, Tamil Nadu. Reach out to us via email at mhs@ssn.edu.in.',
    }
]

const Society = () => {
    return (
        <div className="container" style={{ padding: 'clamp(60px, 10vw, 100px) 1.5rem', position: 'relative', overflow: 'hidden' }}>
            <div className="society-heading">
                <div className="society-eyebrow">Mathematics Honor Society</div>
                <h2>Society Governance</h2>
            </div>

            <Motion.article
                className="faculty-profile"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <img src={faculty.photo} alt={faculty.name} className="faculty-photo" />
                <div>
                    <div className="society-eyebrow">{faculty.role}</div>
                    <h3 className="faculty-name">{faculty.name}</h3>
                    <p className="faculty-designation">{faculty.designation}</p>
                    <p className="faculty-qualifications">{faculty.qualifications}</p>
                    <p className="faculty-bio">{faculty.bio}</p>
                    <div className="faculty-links">
                        <a href={faculty.scholar} target="_blank" rel="noopener noreferrer" className="social-node" aria-label="Google Scholar">
                            <GraduationCap size={20} />
                        </a>
                        <a href={`mailto:${faculty.email}`} className="social-node" aria-label="Email">
                            <Mail size={20} />
                        </a>
                    </div>
                </div>
            </Motion.article>

            <div className="reveal-locked">
                <div className="reveal-notice" role="status">
                    <Lock size={22} />
                    <p>Society Members will be revealed soon</p>
                </div>

                <div className="reveal-blurred" aria-hidden="true" inert>
                    {[2, 4, 4].map((count, row) => (
                        <div key={row} className="reveal-row">
                            {Array.from({ length: count }, (_, i) => (
                                <div key={i} className="reveal-card">
                                    <div className="reveal-avatar" />
                                    <div className="reveal-line" />
                                    <div className="reveal-line reveal-line-short" />
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            <section className="content-card" style={{ marginTop: '4rem' }}>
                <div className="page-header" style={{ textAlign: 'left', marginBottom: '2rem', display: 'block', background: 'none', border: 'none', height: 'auto', padding: 0 }}>
                    <h2 style={{ fontSize: 'clamp(2.5rem, 8vw, 4.5rem)', color: 'var(--primary)', fontWeight: '900', letterSpacing: '-2px', lineHeight: 1.1 }}>
                        Connect With MHS
                    </h2>
                </div>

                <div className="footer-grid">
                    {connectWithMhs.map((item) => (
                        <div key={item.title}>
                            <h3 className="footer-col-title">{item.title}</h3>
                            <p style={{ fontSize: '0.88rem', color: 'var(--text-dim)', lineHeight: 1.8 }}>{item.content}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}

export default Society
