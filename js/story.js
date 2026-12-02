 // Intersection Observer for fade-ins
        document.addEventListener("DOMContentLoaded", function() {
            const observerOptions = {
                root: null,
                rootMargin: '0px',
                threshold: 0.1
            };

            const observer = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target); // Optional: only animate once
                    }
                });
            }, observerOptions);

            document.querySelectorAll('.fade-in-section').forEach(section => {
                observer.observe(section);
            });

            // Timeline Generation & Animation
            const timelineContainer = document.getElementById('timeline-container');
            const years = ['YEAR I', 'YEAR II', 'YEAR III', 'YEAR IV', 'YEAR V', 'YEAR VI', 'YEAR VII', 'EPILOGUE'];
            
            years.forEach((year, index) => {
                const node = document.createElement('div');
                node.className = 'flex flex-col items-center gap-4 group cursor-pointer';
                
                const dot = document.createElement('div');
                dot.className = 'w-3 h-3 rounded-full bg-surface-variant border border-primary/40 waypoint relative z-10';
                dot.id = `waypoint-${index}`;
                
                const label = document.createElement('span');
                label.className = 'font-label-sm text-[10px] text-on-surface-variant/50 tracking-widest absolute top-8 transition-colors duration-300 whitespace-nowrap group-hover:text-primary';
                label.innerText = year;

                node.appendChild(dot);
                node.appendChild(label);
                timelineContainer.appendChild(node);
            });

            // Sequential lighting effect
            setTimeout(() => {
                const waypoints = document.querySelectorAll('.waypoint');
                waypoints.forEach((wp, i) => {
                    setTimeout(() => {
                        wp.classList.add('active');
                        wp.nextElementSibling.classList.replace('text-on-surface-variant/50', 'text-primary');
                        
                        setTimeout(() => {
                            if(i !== waypoints.length -1) {
                                wp.classList.remove('active');
                                wp.nextElementSibling.classList.replace('text-primary', 'text-on-surface-variant/50');
                            }
                        }, 800);

                    }, i * 400); // 400ms delay between each
                });
            }, 1000); // Start after initial fade
        });