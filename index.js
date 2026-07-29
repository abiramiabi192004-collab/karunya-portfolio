/**
 * Custom JavaScript logic for V. Karunya's Geoinformatics Portfolio
 */

document.addEventListener('DOMContentLoaded', () => {
    initTypingAnimation();
    initGisCanvas();
    initMobileNav();
    initScrollEffects();
    initModal();
});

/* --- Typing Animation --- */
function initTypingAnimation() {
    const textElement = document.querySelector('.typing-text');
    const titles = [
        "B.E. Geoinformatics Student",
        "GIS & Remote Sensing Specialist",
        "GPS & Spatial Data Analyst"
    ];
    let titleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
        const currentTitle = titles[titleIndex];
        if (isDeleting) {
            textElement.textContent = currentTitle.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50;
        } else {
            textElement.textContent = currentTitle.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 150;
        }

        if (!isDeleting && charIndex === currentTitle.length) {
            isDeleting = true;
            typingSpeed = 2000; // pause at full word
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            titleIndex = (titleIndex + 1) % titles.length;
            typingSpeed = 500; // pause before typing next word
        }

        setTimeout(type, typingSpeed);
    }

    if (textElement) {
        setTimeout(type, 1000);
    }
}

/* --- GIS Background Particle Network (Canvas) --- */
function initGisCanvas() {
    const canvas = document.getElementById('gisCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
        width = (canvas.width = window.innerWidth);
        height = (canvas.height = window.innerHeight);
        generatePoints();
    });

    const numPoints = 65;
    let points = [];
    
    // Grid contour lines configuration
    const numContours = 4;
    let contours = [];

    class Point {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.radius = Math.random() * 2 + 1.5;
            this.pulse = Math.random() * Math.PI;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.pulse += 0.02;

            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
        }

        draw() {
            ctx.beginPath();
            const r = this.radius + Math.sin(this.pulse) * 0.8;
            ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 180, 216, ${0.4 + Math.sin(this.pulse) * 0.2})`;
            ctx.fill();
        }
    }

    function generatePoints() {
        points = [];
        for (let i = 0; i < numPoints; i++) {
            points.push(new Point());
        }

        contours = [];
        for (let i = 0; i < numContours; i++) {
            contours.push({
                y: (height / (numContours + 1)) * (i + 1),
                amplitude: Math.random() * 30 + 15,
                frequency: Math.random() * 0.003 + 0.001,
                offset: Math.random() * 100
            });
        }
    }

    generatePoints();

    function animate() {
        ctx.clearRect(0, 0, width, height);

        // 1. Draw contour lines (representing topographic elevation maps)
        ctx.strokeStyle = 'rgba(0, 180, 216, 0.03)';
        ctx.lineWidth = 1.5;
        contours.forEach(c => {
            ctx.beginPath();
            for (let x = 0; x < width; x += 10) {
                const y = c.y + Math.sin(x * c.frequency + c.offset) * c.amplitude;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            c.offset += 0.002;
        });

        // 2. Draw satellite/constellation connection lines
        ctx.lineWidth = 0.8;
        for (let i = 0; i < points.length; i++) {
            for (let j = i + 1; j < points.length; j++) {
                const dx = points[i].x - points[j].x;
                const dy = points[i].y - points[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 120) {
                    ctx.strokeStyle = `rgba(0, 180, 216, ${0.08 * (1 - dist / 120)})`;
                    ctx.beginPath();
                    ctx.moveTo(points[i].x, points[i].y);
                    ctx.lineTo(points[j].x, points[j].y);
                    ctx.stroke();
                }
            }
        }

        // 3. Draw GPS Node Points
        points.forEach(p => {
            p.update();
            p.draw();
        });

        requestAnimationFrame(animate);
    }

    animate();
}

/* --- Mobile Navbar Control --- */
function initMobileNav() {
    const menuBtn = document.getElementById('menuBtn');
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-link');

    if (menuBtn && navbar) {
        menuBtn.addEventListener('click', () => {
            navbar.classList.toggle('active');
            const icon = menuBtn.querySelector('i');
            if (navbar.classList.contains('active')) {
                icon.className = 'fa-solid fa-xmark';
            } else {
                icon.className = 'fa-solid fa-bars';
            }
        });

        // Close navbar on link click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navbar.classList.remove('active');
                menuBtn.querySelector('i').className = 'fa-solid fa-bars';
            });
        });
    }
}

/* --- Scroll Effects --- */
function initScrollEffects() {
    const header = document.querySelector('.header');
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    // Setup scroll reveals for elegant entry animations
    sections.forEach((sec, idx) => {
        if (idx !== 0) { // Keep hero loaded instantly
            sec.classList.add('reveal');
        }
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.15
    });

    sections.forEach(sec => {
        if (sec.classList.contains('reveal')) {
            revealObserver.observe(sec);
        }
    });

    // Window scroll event
    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY;

        // Sticky nav class toggle
        if (scrollPos > 50) {
            header.classList.add('scrolled');
            scrollTopBtn.classList.add('show');
        } else {
            header.classList.remove('scrolled');
            scrollTopBtn.classList.remove('show');
        }

        // Active link highlighting
        let currentSection = '';
        sections.forEach(sec => {
            const sectionTop = sec.offsetTop - 120;
            if (scrollPos >= sectionTop) {
                currentSection = sec.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    });

    // Scroll to Top action
    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

/* --- Media Lightbox Modals --- */
function initModal() {
    const modal = document.getElementById('mediaModal');
    const modalImg = document.getElementById('modalImg');
    const modalClose = document.getElementById('modalClose');
    const viewCertificateBtn = document.getElementById('viewCertificateBtn');
    const viewResumeBtn = document.getElementById('viewResumeBtn');

    function openModal(imgSrc) {
        if (modal && modalImg) {
            modalImg.src = imgSrc;
            modal.classList.add('show');
            document.body.style.overflow = 'hidden'; // lock scroll
        }
    }

    function closeModal() {
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto'; // restore scroll
        }
    }

    if (viewCertificateBtn) {
        viewCertificateBtn.addEventListener('click', () => {
            openModal('assets/certificate.jpg?v=2');
        });
    }



    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    // Escape key closes modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}
