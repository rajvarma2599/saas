// Modern SaaS Analytics Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Theme Management
    const themeToggle = document.querySelector('.theme-toggle');
    const body = document.body;
    let currentTheme = localStorage.getItem('theme') || 'light';

    function setTheme(theme) {
        body.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
        currentTheme = theme;
    }

    setTheme(currentTheme);

    themeToggle.addEventListener('click', function() {
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
    });

    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const menuSpans = menuToggle.querySelectorAll('span');

    function toggleMenu() {
        sidebar.classList.toggle('open');
        menuSpans.forEach((span, index) => {
            if (sidebar.classList.contains('open')) {
                span.style.transform = index === 0 ? 'rotate(45deg) translate(5px, 5px)' :
                                    index === 1 ? 'opacity: 0' :
                                    'rotate(-45deg) translate(7px, -6px)';
            } else {
                span.style.transform = 'none';
                span.style.opacity = '1';
            }
        });
    }

    menuToggle.addEventListener('click', toggleMenu);

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(event) {
        if (window.innerWidth <= 1024) {
            if (!sidebar.contains(event.target) && !menuToggle.contains(event.target)) {
                sidebar.classList.remove('open');
                menuSpans.forEach(span => {
                    span.style.transform = 'none';
                    span.style.opacity = '1';
                });
            }
        }
    });

    // Navigation Active States
    const navLinks = document.querySelectorAll('.nav-link, .sidebar-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');

            // If it's an external link (not #), allow normal navigation
            if (href && href !== '#') {
                return; // Let the browser handle the navigation
            }

            e.preventDefault();

            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));

            // Add active class to clicked link
            this.classList.add('active');

            // Close mobile menu after navigation
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('open');
                menuSpans.forEach(span => {
                    span.style.transform = 'none';
                    span.style.opacity = '1';
                });
            }

            // Smooth scroll to section if it exists
            const sectionId = this.getAttribute('data-section');
            if (sectionId) {
                const section = document.getElementById(sectionId);
                if (section) {
                    section.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // Date Selector
    const dateBtns = document.querySelectorAll('.date-btn');
    dateBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            dateBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Here you would typically update the dashboard data based on the selected date range
            console.log('Date range changed to:', this.textContent);
        });
    });

    // Chart Type Selector
    const chartTypeBtns = document.querySelectorAll('.chart-type-btn');
    chartTypeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            chartTypeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Update chart type
            updateChart(this.getAttribute('data-type'));
        });
    });

    // Enhanced Chart Implementation
    function updateChart(type) {
        const canvas = document.getElementById('analyticsChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const chartData = [12, 19, 3, 5, 2, 3, 9, 15, 8, 12, 6, 10];
        const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Set canvas size with device pixel ratio for crisp rendering
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        // Adjust canvas style size
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';

        // Chart dimensions
        const chartWidth = rect.width - 80;
        const chartHeight = rect.height - 80;
        const startX = 60;
        const startY = rect.height - 60;

        // Find max value for scaling
        const maxValue = Math.max(...chartData);

        // Draw axes
        ctx.strokeStyle = 'var(--border-color)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(startX + chartWidth, startY);
        ctx.moveTo(startX, startY);
        ctx.lineTo(startX, startY - chartHeight);
        ctx.stroke();

        // Draw grid lines
        ctx.strokeStyle = 'var(--bg-tertiary)';
        ctx.lineWidth = 0.5;
        for (let i = 1; i < 5; i++) {
            const y = startY - (i * chartHeight / 5);
            ctx.beginPath();
            ctx.moveTo(startX, y);
            ctx.lineTo(startX + chartWidth, y);
            ctx.stroke();
        }

        if (type === 'bar') {
            // Draw bars
            const barWidth = (chartWidth / chartData.length) * 0.8; // 80% of available space
            const barSpacing = chartWidth / chartData.length;

            chartData.forEach((value, index) => {
                const barHeight = (value / maxValue) * chartHeight;
                const x = startX + (index * barSpacing) + (barSpacing - barWidth) / 2;
                const y = startY - barHeight;

                // Bar gradient
                const gradient = ctx.createLinearGradient(0, y, 0, startY);
                gradient.addColorStop(0, 'var(--primary-color)');
                gradient.addColorStop(1, 'var(--primary-dark)');

                ctx.fillStyle = gradient;
                ctx.fillRect(x, y, barWidth, barHeight);

                // Bar border
                ctx.strokeStyle = 'var(--primary-dark)';
                ctx.lineWidth = 1;
                ctx.strokeRect(x, y, barWidth, barHeight);
            });
        } else if (type === 'line') {
            // Draw line chart
            ctx.strokeStyle = 'var(--primary-color)';
            ctx.lineWidth = 3;
            ctx.beginPath();

            const points = chartData.map((value, index) => ({
                x: startX + (index * chartWidth / (chartData.length - 1)),
                y: startY - (value / maxValue) * chartHeight
            }));

            // Draw smooth curve
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length - 1; i++) {
                const xc = (points[i].x + points[i + 1].x) / 2;
                const yc = (points[i].y + points[i + 1].y) / 2;
                ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
            }
            ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
            ctx.stroke();

            // Draw points
            points.forEach((point) => {
                ctx.fillStyle = 'var(--bg-primary)';
                ctx.strokeStyle = 'var(--primary-color)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(point.x, point.y, 4, 0, 2 * Math.PI);
                ctx.fill();
                ctx.stroke();
            });
        } else if (type === 'pie') {
            // Draw pie chart
            const centerX = startX + chartWidth / 2;
            const centerY = startY - chartHeight / 2;
            const radius = Math.min(chartWidth, chartHeight) / 3;

            let startAngle = 0;
            const total = chartData.reduce((a, b) => a + b, 0);

            chartData.forEach((value, index) => {
                const sliceAngle = (value / total) * 2 * Math.PI;
                const endAngle = startAngle + sliceAngle;

                ctx.beginPath();
                ctx.moveTo(centerX, centerY);
                ctx.arc(centerX, centerY, radius, startAngle, endAngle);
                ctx.closePath();

                const hue = (index * 360) / chartData.length;
                ctx.fillStyle = `hsl(${hue}, 70%, 60%)`;
                ctx.fill();

                ctx.strokeStyle = 'var(--bg-primary)';
                ctx.lineWidth = 2;
                ctx.stroke();

                startAngle = endAngle;
            });

            // Draw center circle for donut effect
            ctx.fillStyle = 'var(--bg-primary)';
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius * 0.3, 0, 2 * Math.PI);
            ctx.fill();
        }

        // Draw labels
        ctx.fillStyle = 'var(--text-secondary)';
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'center';
        labels.forEach((label, index) => {
            let x;
            if (type === 'pie') {
                x = startX + chartWidth / 2;
            } else {
                x = startX + (index * chartWidth / (chartData.length - 1));
            }
            ctx.fillText(label, x, startY + 20);
        });

        // Draw Y-axis values (only for bar and line charts)
        if (type !== 'pie') {
            ctx.textAlign = 'right';
            for (let i = 0; i <= 5; i++) {
                const value = Math.round((maxValue / 5) * i);
                const y = startY - (i * chartHeight / 5) + 4;
                ctx.fillText(value.toString(), startX - 10, y);
            }
        }
    }

    // Initialize chart
    updateChart('bar');

    // Metric Animations
    const metricValues = document.querySelectorAll('.metric-value');
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateNumber(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    metricValues.forEach(metric => {
        observer.observe(metric);
    });

    function animateNumber(element) {
        const target = parseInt(element.textContent.replace(/[^\d]/g, ''));
        const duration = 2000;
        const start = performance.now();
        const startValue = 0;

        function update(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);

            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const currentValue = Math.floor(startValue + (target - startValue) * easeOutQuart);

            element.textContent = element.textContent.replace(/\d+/, currentValue.toLocaleString());

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    // Traffic Bar Animations
    const trafficBars = document.querySelectorAll('.bar-fill');
    const trafficObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.width = entry.target.style.width || '0%';
                setTimeout(() => {
                    entry.target.style.width = entry.target.getAttribute('style').split('width: ')[1].split(';')[0];
                }, 200);
                trafficObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    trafficBars.forEach(bar => {
        trafficObserver.observe(bar);
    });

    // Workflow Step Interactions
    const stepCards = document.querySelectorAll('.step-card');
    stepCards.forEach((step, index) => {
        step.addEventListener('click', function() {
            stepCards.forEach(s => s.classList.remove('active'));
            this.classList.add('active');

            // Add a subtle pulse animation
            this.style.animation = 'none';
            setTimeout(() => {
                this.style.animation = 'pulse 0.6s ease-out';
            }, 10);
        });

        // Keyboard navigation
        step.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });

    // Add pulse animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(style);

    // User Profile Dropdown (placeholder for future implementation)
    const userProfile = document.querySelector('.user-profile');
    userProfile.addEventListener('click', function() {
        // Here you would typically show a dropdown menu
        console.log('User profile clicked - dropdown would open here');
    });

    // Window Resize Handler
    window.addEventListener('resize', function() {
        if (window.innerWidth > 1024) {
            sidebar.classList.remove('open');
            menuSpans.forEach(span => {
                span.style.transform = 'none';
                span.style.opacity = '1';
            });
        }

        // Reinitialize chart on resize
        updateChart(document.querySelector('.chart-type-btn.active').getAttribute('data-type'));
    });

    // Loading States (for future API integration)
    function showLoading(element) {
        element.style.opacity = '0.6';
        element.style.pointerEvents = 'none';
        element.innerHTML = '<div class="loading-spinner"></div>' + element.innerHTML;
    }

    function hideLoading(element) {
        element.style.opacity = '1';
        element.style.pointerEvents = 'auto';
        const spinner = element.querySelector('.loading-spinner');
        if (spinner) spinner.remove();
    }

    // Add loading spinner styles
    const loadingStyle = document.createElement('style');
    loadingStyle.textContent = `
        .loading-spinner {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 2px solid var(--border-color);
            border-radius: 50%;
            border-top-color: var(--primary-color);
            animation: spin 1s ease-in-out infinite;
            margin-right: 0.5rem;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(loadingStyle);

    // Accessibility: Skip to main content (for screen readers)
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link';
    skipLink.style.cssText = `
        position: absolute;
        top: -40px;
        left: 6px;
        background: var(--primary-color);
        color: white;
        padding: 8px;
        text-decoration: none;
        border-radius: 4px;
        z-index: 1001;
        transition: top 0.3s;
    `;
    skipLink.addEventListener('focus', function() {
        this.style.top = '6px';
    });
    skipLink.addEventListener('blur', function() {
        this.style.top = '-40px';
    });
    document.body.insertBefore(skipLink, document.body.firstChild);

    // Add skip link styles
    const skipLinkStyle = document.createElement('style');
    skipLinkStyle.textContent = `
        .skip-link:focus {
            top: 6px;
        }
    `;
    document.head.appendChild(skipLinkStyle);

    // Performance monitoring (for development)
    if ('performance' in window && 'timing' in performance) {
        window.addEventListener('load', function() {
            const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
            console.log('Page load time:', loadTime + 'ms');
        });
    }

    // Error handling
    window.addEventListener('error', function(e) {
        console.error('JavaScript error:', e.error);
        // Here you could send error reports to a logging service
    });

    // Service Worker registration (for PWA capabilities)
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
            // navigator.serviceWorker.register('/sw.js')
            //     .then(registration => console.log('SW registered'))
            //     .catch(error => console.log('SW registration failed'));
        });
    }
});
