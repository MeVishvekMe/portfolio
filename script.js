/* ── Scroll reveal ── */
const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting)
            setTimeout(() => entry.target.classList.add('visible'), 80);
    });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Stagger grid children
document.querySelectorAll(
    '.proj-grid .reveal, .exp-grid .reveal, .skills-grid .reveal'
).forEach((el, i) => {
    el.style.transitionDelay = (i * 80) + 'ms';
});

/* ── Years of experience (computed from the dates in Work Experience) ── */
const MONTHS = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
};

function parseMonthYear(text) {
    const match = text.trim().match(/([A-Za-z]+)\s*,?\s*(\d{4})/);
    if (!match) return null;
    const month = MONTHS[match[1].slice(0, 3).toLowerCase()];
    if (month === undefined) return null;
    return new Date(Number(match[2]), month, 1);
}

const jobRanges = [...document.querySelectorAll('.exp-date')].map(el => {
    const [startText, endText] = el.textContent.split(/[—–]/).map(s => s.trim());
    const start = parseMonthYear(startText);
    if (!start) return null;

    let end;
    if (!endText) {
        // a single month (freelance / one-off role)
        end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
    } else if (/present/i.test(endText)) {
        end = new Date();
    } else {
        const parsed = parseMonthYear(endText);
        // a month/year end date means the end of that month
        end = parsed ? new Date(parsed.getFullYear(), parsed.getMonth() + 1, 1) : new Date();
    }
    return { start, end };
}).filter(Boolean);

const yoeEl = document.getElementById('yoe-value');
if (yoeEl && jobRanges.length) {
    const earliest = new Date(Math.min(...jobRanges.map(r => r.start)));
    const latest = new Date(Math.max(...jobRanges.map(r => r.end)));
    const years = (latest - earliest) / 31557600000; // 365.25 days in ms
    yoeEl.textContent = years.toFixed(1);
}

/* ── Active nav on scroll ── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    // If user is at (or near) the very bottom of the page, force "contact" active
    const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 150;
    if (atBottom) {
        navLinks.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === '#contact');
        });
        return;
    }

    let current = '';
    sections.forEach(s => {
        if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
    navLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
});

/* ── Contact form → EmailJS ── */
async function sendMail() {
    const name = document.getElementById('cf-name').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    const subject = document.getElementById('cf-subject').value.trim();
    const message = document.getElementById('cf-message').value.trim();
    const status = document.getElementById('form-status');

    if (!name || !email || !message) {
        status.style.color = 'var(--accent3)';
        status.textContent = '▸ Please fill in name, email, and message.';
        return;
    }

    status.style.color = 'var(--text-dim)';
    status.textContent = '▸ Sending...';

    try {
        await emailjs.send(
            'service_o68rmtm',   // ← replace with your Service ID
            'template_itjyqck',  // ← replace with your Template ID
            {
                from_name: name,
                from_email: email,
                subject: subject || 'Portfolio Enquiry',
                message: message,
                to_email: 'methwani.vishvek09@gmail.com'
            }
        );

        status.style.color = 'var(--accent)';
        status.textContent = '▸ Message sent successfully!';
        document.getElementById('cf-name').value = '';
        document.getElementById('cf-email').value = '';
        document.getElementById('cf-subject').value = '';
        document.getElementById('cf-message').value = '';
    } catch (err) {
        status.style.color = 'var(--accent3)';
        status.textContent = '▸ Failed to send. Please try again.';
        console.error('EmailJS error:', err);
    }

    setTimeout(() => { status.textContent = ''; }, 5000);
}

// Allow Enter key in single-line fields to submit
document.querySelectorAll('#cf-name, #cf-email, #cf-subject').forEach(el => {
    el.addEventListener('keydown', e => { if (e.key === 'Enter') sendMail(); });
});