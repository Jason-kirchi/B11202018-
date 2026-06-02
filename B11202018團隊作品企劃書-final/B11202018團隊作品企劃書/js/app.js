document.addEventListener('DOMContentLoaded', () => {
    // 1. Navbar scroll effect & Scroll progress indicator
    const navbar = document.querySelector('.navbar');
    const progressBar = document.querySelector('.scroll-progress-bar');
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section');

    const handleScroll = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        
        // Toggle navbar scrolled style
        if (scrollTop > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update progress bar
        if (docHeight > 0) {
            const scrollPercent = (scrollTop / docHeight) * 100;
            progressBar.style.width = scrollPercent + '%';
        }

        // Active nav link scroll spy
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (scrollTop >= sectionTop && scrollTop < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });

        // Show/hide scroll-to-top button
        const scrollToTopBtn = document.querySelector('.scroll-to-top');
        if (scrollTop > 500) {
            scrollToTopBtn.classList.add('show');
        } else {
            scrollToTopBtn.classList.remove('show');
        }
    };

    window.addEventListener('scroll', handleScroll);

    // Scroll to Top Button Action
    document.querySelector('.scroll-to-top').addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // 2. Scroll Reveal Animation
    const reveals = document.querySelectorAll('.reveal');
    const revealOnScroll = () => {
        reveals.forEach(reveal => {
            const windowHeight = window.innerHeight;
            const elementTop = reveal.getBoundingClientRect().top;
            const elementVisible = 100; // Trigger when 100px visible

            if (elementTop < windowHeight - elementVisible) {
                reveal.classList.add('active');
            }
        });
    };
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Trigger once on load

    // 3. Four-Layer Architecture Interactive Switcher
    const tabBtns = document.querySelectorAll('.tab-btn');
    const archBlocks = document.querySelectorAll('.arch-info-block');
    
    // SVG graphic elements to highlight in CSS/JS
    const svgWearable = document.getElementById('svg-wearable');
    const svgCloud = document.getElementById('svg-cloud');
    const svgApp = document.getElementById('svg-app');
    const svgRecycle = document.getElementById('svg-recycle');
    const svgFlowLines = document.querySelectorAll('.svg-flow-line');

    const updateSvgHighlight = (layerNum) => {
        const svgElements = {
            1: svgWearable,
            2: svgCloud,
            3: svgApp,
            4: svgRecycle
        };

        // Reset all SVG element classes
        Object.values(svgElements).forEach(el => {
            if (el) {
                el.style.filter = 'none';
                el.style.opacity = '0.5';
            }
        });
        
        if (svgFlowLines) {
            svgFlowLines.forEach(line => {
                line.style.stroke = 'rgba(255,255,255,0.1)';
                line.style.animationPlayState = 'paused';
            });
        }

        // Highlight selected layer
        const targetEl = svgElements[layerNum];
        if (targetEl) {
            targetEl.style.opacity = '1';
            if (layerNum === 1 || layerNum === 4) {
                targetEl.style.filter = 'drop-shadow(0 0 8px var(--primary-light))';
            } else {
                targetEl.style.filter = 'drop-shadow(0 0 8px var(--secondary-light))';
            }
        }

        // Activate corresponding lines
        if (svgFlowLines && svgFlowLines.length >= layerNum) {
            for (let i = 0; i < layerNum; i++) {
                if (svgFlowLines[i]) {
                    svgFlowLines[i].style.stroke = layerNum === 1 || layerNum === 4 ? 'var(--primary)' : 'var(--secondary)';
                    svgFlowLines[i].style.animationPlayState = 'running';
                }
            }
        }
    };

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const layer = btn.getAttribute('data-layer');

            // Set active class on buttons
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Show active text content
            archBlocks.forEach(block => {
                block.classList.remove('active');
                if (block.getAttribute('data-layer') === layer) {
                    block.classList.add('active');
                }
            });

            // Update graphic representation
            updateSvgHighlight(parseInt(layer));
        });
    });

    // Initialize SVG highlight for layer 1
    updateSvgHighlight(1);

    // 4. Live Health Metrics Dashboard Simulator
    // Select both heart rate display elements
    const heartVals = document.querySelectorAll('#heart-rate-val');
    const oxygenVal = document.getElementById('blood-oxygen-val');
    const stepVal = document.getElementById('steps-val');
    const stepsCardVal = document.getElementById('steps-card-val');
    
    // Heart Rate chart SVG update
    const chartPath = document.getElementById('chart-path');
    const points = [40, 50, 42, 45, 90, 10, 48, 52, 49, 45, 48]; // Baseline points
    
    let baseSteps = 4280;
    let simState = 'normal'; // 'normal', 'fall', 'heart'

    const generateSvgPath = (dataPoints) => {
        const width = 360;
        const height = 90;
        const stepX = width / (dataPoints.length - 1);
        let pathString = `M 0 ${height - dataPoints[0]}`;
        
        for (let i = 1; i < dataPoints.length; i++) {
            const x = i * stepX;
            const y = height - dataPoints[i];
            pathString += ` L ${x} ${y}`;
        }
        return pathString;
    };

    const updateHealthMetrics = () => {
        // If state is not normal, handle simulated updates
        if (simState !== 'normal') {
            if (simState === 'fall') {
                // Flatline wave
                points.shift();
                // Slowly drift to flatline
                const lastVal = points[points.length - 1];
                const driftVal = lastVal + (45 - lastVal) * 0.4;
                points.push(driftVal);
                
                heartVals.forEach(el => el.innerText = '0');
                if (oxygenVal) oxygenVal.innerText = '--%';
            } else if (simState === 'heart') {
                // High rate wave
                points.shift();
                // Erratic high/low points
                const heartPulseHeight = 35 + Math.random() * 20 + (Math.random() > 0.5 ? 25 : -25);
                points.push(Math.max(10, Math.min(85, heartPulseHeight)));
                
                heartVals.forEach(el => el.innerText = '138');
                if (oxygenVal) oxygenVal.innerText = '94%';
            }
            
            if (chartPath) {
                chartPath.setAttribute('d', generateSvgPath(points));
            }
            return;
        }

        // Randomly simulate Heart Rate (72 - 88 bpm)
        const hr = Math.floor(72 + Math.random() * 16);
        heartVals.forEach(el => el.innerText = hr);
        
        // Randomly simulate Blood Oxygen (97% - 99%)
        const ox = Math.floor(97 + Math.random() * 3);
        if (oxygenVal) oxygenVal.innerText = ox + '%';

        // Increment Steps naturally
        baseSteps += Math.floor(Math.random() * 3);
        if (stepVal) {
            stepVal.innerText = baseSteps.toLocaleString();
        }
        if (stepsCardVal) {
            stepsCardVal.innerText = baseSteps.toLocaleString();
        }

        // Modify path points dynamically for heart rate wave effect
        points.shift();
        // Add random point, mimicking a pulse wave
        const randomHeight = 35 + Math.random() * 20 + (Math.random() > 0.85 ? 30 : -15);
        points.push(Math.max(10, Math.min(85, randomHeight)));

        if (chartPath) {
            chartPath.setAttribute('d', generateSvgPath(points));
        }
    };

    // Initialize chart
    if (chartPath) {
        chartPath.setAttribute('d', generateSvgPath(points));
    }
    setInterval(updateHealthMetrics, 2000);

    // 5. Warning System Terminal Simulator
    const terminalLog = document.getElementById('terminal-log');
    
    const logs = [
        { type: 'info', msg: '系統啟動，感測器藍牙配對成功' },
        { type: 'info', msg: '建立個人健康基準線與跌倒判定模型...' },
        { type: 'info', msg: 'AI 核心雲端引擎連線成功。' },
        { type: 'info', msg: '開始實時非侵入式健康監測。' },
        { type: 'warn', msg: '警告：檢測到長者起立速度異常，防跌演算法加強分析中' },
        { type: 'info', msg: '異常已排除，姿態判定為常規活動。' },
        { type: 'info', msg: '設備剩餘電量 88%，預估可使用 45 天。' },
        { type: 'info', msg: '今日健康日誌已同步至守護者 APP 雲端備份。' },
        { type: 'warn', msg: '注意：偵測到血氧微幅下降 (96%)，已發送長者深呼吸語音提醒' },
        { type: 'info', msg: '血氧恢復為 98%，預警解除。' }
    ];

    let logIndex = 0;

    const addLogEntry = () => {
        if (!terminalLog) return;
        
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        
        const log = logs[logIndex];
        const logClass = log.type === 'warn' ? 'log-warn' : 'log-info';
        const typeLabel = log.type === 'warn' ? '[WARNING]' : '[INFO]';
        
        const p = document.createElement('p');
        p.innerHTML = `<span class="log-time">${timeStr}</span> <span class="${logClass}">${typeLabel} ${log.msg}</span>`;
        
        terminalLog.appendChild(p);
        terminalLog.scrollTop = terminalLog.scrollHeight;

        logIndex = (logIndex + 1) % logs.length;
    };

    // Add initial few entries
    addLogEntry();
    setTimeout(addLogEntry, 3000);
    setTimeout(addLogEntry, 7000);

    // Poll new logs continuously
    setInterval(addLogEntry, 8000);

    // 6. ESG Statistics Counter Animation
    const esgStats = [
        { id: 'esg-waste-val', start: 0, target: 1420, current: 0, suffix: ' kg', speed: 1.5 },
        { id: 'esg-cycles-val', start: 0, target: 385, current: 0, suffix: ' 次', speed: 1 },
        { id: 'esg-communities-val', start: 0, target: 12, current: 0, suffix: ' 個社區', speed: 0.1 }
    ];

    let countersStarted = false;

    const startCounters = () => {
        if (countersStarted) return;
        countersStarted = true;

        esgStats.forEach(stat => {
            const el = document.getElementById(stat.id);
            if (!el) return;

            const increment = stat.target / (60 * stat.speed); // 60fps * duration
            const updateCount = () => {
                stat.current += increment;
                if (stat.current >= stat.target) {
                    el.innerText = Math.round(stat.target).toLocaleString() + stat.suffix;
                } else {
                    el.innerText = Math.round(stat.current).toLocaleString() + stat.suffix;
                    requestAnimationFrame(updateCount);
                }
            };
            updateCount();
        });

        // Slowly increment the waste count over time to look alive!
        setInterval(() => {
            const wasteEl = document.getElementById('esg-waste-val');
            if (wasteEl) {
                const currentVal = esgStats[0].target + 0.1;
                esgStats[0].target = currentVal;
                wasteEl.innerText = currentVal.toFixed(1) + ' kg';
            }
        }, 3000);
    };

    // Scroll trigger for counters
    const counterSection = document.getElementById('dashboard');
    window.addEventListener('scroll', () => {
        if (!counterSection) return;
        const rect = counterSection.getBoundingClientRect();
        if (rect.top <= window.innerHeight - 150) {
            startCounters();
        }
    });

    // 7. Mobile Navigation Toggle Menu
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinksList = document.querySelector('.nav-links');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            if (navLinksList.style.display === 'flex') {
                navLinksList.style.display = 'none';
            } else {
                navLinksList.style.display = 'flex';
                navLinksList.style.flexDirection = 'column';
                navLinksList.style.position = 'absolute';
                navLinksList.style.top = 'var(--nav-height)';
                navLinksList.style.left = '0';
                navLinksList.style.width = '100%';
                navLinksList.style.background = 'rgba(8, 12, 20, 0.95)';
                navLinksList.style.padding = '1.5rem 2rem';
                navLinksList.style.borderBottom = '1px solid var(--border-color)';
                navLinksList.style.gap = '1.5rem';
            }
        });
    }

    // Close mobile nav when link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768 && navLinksList) {
                navLinksList.style.display = 'none';
            }
        });
    });

    // === 8. AI Simulator Controls ===
    const btnSimNormal = document.getElementById('btn-sim-normal');
    const btnSimFall = document.getElementById('btn-sim-fall');
    const btnSimHeart = document.getElementById('btn-sim-heart');
    
    const dashPanel = document.getElementById('panel-health');
    const badgeStatus = document.getElementById('badge-status');
    const terminalLogEl = document.getElementById('terminal-log');
    
    // Hero device elements
    const heroFallCard = document.getElementById('float-card-1');
    const bandPulseIcon = document.querySelector('.band-pulse');
    
    const setSimState = (state) => {
        simState = state;
        
        // Reset active classes on buttons
        [btnSimNormal, btnSimFall, btnSimHeart].forEach(btn => {
            if (btn) btn.classList.remove('active');
        });
        
        // Reset dashboard alert classes
        if (dashPanel) {
            dashPanel.classList.remove('state-fall', 'state-heart');
        }
        if (badgeStatus) {
            badgeStatus.className = 'dash-status-dot';
            badgeStatus.innerHTML = '<span></span> 監測中';
        }
        if (heroFallCard) {
            heroFallCard.style.background = 'rgba(17, 24, 39, 0.7)';
            heroFallCard.style.borderColor = 'var(--border-color)';
            heroFallCard.innerHTML = '<i class="fa-solid fa-circle-check" style="color:var(--primary)"></i><div class="fd-info"><span>防跌倒狀態</span><p>監測正常</p></div>';
        }
        if (bandPulseIcon) {
            bandPulseIcon.className = 'fa-solid fa-heartbeat band-pulse';
            bandPulseIcon.style.color = 'var(--danger)';
            bandPulseIcon.style.animation = 'pulse 1s infinite alternate';
        }
        
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        
        if (state === 'normal') {
            if (btnSimNormal) btnSimNormal.classList.add('active');
            
            // Add Info Log
            if (terminalLogEl) {
                const p = document.createElement('p');
                p.innerHTML = `<span class="log-time">${timeStr}</span> <span class="log-info">[INFO] 系統恢復常規安全防護監測，預警解除。</span>`;
                terminalLogEl.appendChild(p);
                terminalLogEl.scrollTop = terminalLogEl.scrollHeight;
            }
        } 
        else if (state === 'fall') {
            if (btnSimFall) btnSimFall.classList.add('active');
            if (dashPanel) dashPanel.classList.add('state-fall');
            if (badgeStatus) {
                badgeStatus.className = 'dash-status-dot state-fall';
                badgeStatus.innerHTML = '<span></span> 監測異常 - 偵測跌倒';
            }
            
            // Trigger value updates instantly
            updateHealthMetrics();
            
            // Update Hero device fallback alert
            if (heroFallCard) {
                heroFallCard.style.background = 'rgba(239, 68, 68, 0.15)';
                heroFallCard.style.borderColor = 'var(--danger)';
                heroFallCard.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger)"></i><div class="fd-info"><span style="color:var(--danger)">防跌倒狀態</span><p style="color:var(--danger)">偵測到摔倒！</p></div>';
            }
            if (bandPulseIcon) {
                // flatline look
                bandPulseIcon.className = 'fa-solid fa-heart-crack band-pulse';
                bandPulseIcon.style.color = 'var(--text-muted)';
                bandPulseIcon.style.animation = 'none';
            }
            
            // Add Warning Log
            if (terminalLogEl) {
                const p = document.createElement('p');
                p.innerHTML = `<span class="log-time">${timeStr}</span> <span class="log-warn" style="color:var(--danger); font-weight:bold;">[ALERT] 偵測到重大異常：長者於客廳發生跌倒摔倒！</span>`;
                terminalLogEl.appendChild(p);
                
                const p2 = document.createElement('p');
                p2.innerHTML = `<span class="log-time">${timeStr}</span> <span class="log-warn" style="color:var(--danger);">[ALERT] 10秒內無手動取消將啟動緊急通報程序，發送簡訊與 GPS 定位給家屬與合作醫療院所。</span>`;
                terminalLogEl.appendChild(p2);
                
                terminalLogEl.scrollTop = terminalLogEl.scrollHeight;
            }
        } 
        else if (state === 'heart') {
            if (btnSimHeart) btnSimHeart.classList.add('active');
            if (dashPanel) dashPanel.classList.add('state-heart');
            if (badgeStatus) {
                badgeStatus.className = 'dash-status-dot state-heart';
                badgeStatus.innerHTML = '<span></span> 注意 - 心率異常';
            }
            
            // Trigger value updates instantly
            updateHealthMetrics();
            
            if (bandPulseIcon) {
                bandPulseIcon.style.animation = 'pulse 0.3s infinite alternate'; // very fast beating
            }
            
            // Add Warning Log
            if (terminalLogEl) {
                const p = document.createElement('p');
                p.innerHTML = `<span class="log-time">${timeStr}</span> <span class="log-warn" style="color:var(--warning); font-weight:bold;">[WARNING] 異常事件：偵測到突發心率過速 (138 BPM)，血氧微幅降至 94%。</span>`;
                terminalLogEl.appendChild(p);
                
                const p2 = document.createElement('p');
                p2.innerHTML = `<span class="log-time">${timeStr}</span> <span class="log-info">[INFO] 系統已啟動長者語音深呼吸引導，並向雲端健康日誌記錄此異常事件。</span>`;
                terminalLogEl.appendChild(p2);
                
                terminalLogEl.scrollTop = terminalLogEl.scrollHeight;
            }
        }
    };
    
    if (btnSimNormal) btnSimNormal.addEventListener('click', () => setSimState('normal'));
    if (btnSimFall) btnSimFall.addEventListener('click', () => setSimState('fall'));
    if (btnSimHeart) btnSimHeart.addEventListener('click', () => setSimState('heart'));


    // === 9. ESG Calculator Logic ===
    const calcPlan = document.getElementById('esg-calc-plan');
    const calcDuration = document.getElementById('esg-calc-duration');
    const durationVal = document.getElementById('esg-duration-val');
    
    const calcSavings = document.getElementById('esg-calc-savings');
    const calcWaste = document.getElementById('esg-calc-waste');
    const calcCarbon = document.getElementById('esg-calc-carbon');
    
    // Formula coefficients: [BuyoutCost, RentCost, WasteSaved, CarbonSaved]
    const planConfigs = {
        basic: { buyout: 12000, rent: 399, waste: 80, carbon: 2.5 },
        standard: { buyout: 25000, rent: 799, waste: 200, carbon: 6.3 },
        premium: { buyout: 90000, rent: 2999, waste: 750, carbon: 24.2 }
    };
    
    const updateCalculator = () => {
        if (!calcPlan || !calcDuration) return;
        const plan = calcPlan.value;
        const months = parseInt(calcDuration.value);
        
        if (durationVal) {
            durationVal.innerText = `${months} 個月`;
        }
        
        const config = planConfigs[plan] || planConfigs.standard;
        
        // Calculate savings
        const buyoutCost = config.buyout;
        const totalRentCost = config.rent * months;
        const savings = buyoutCost - totalRentCost;
        
        // Calculate waste and carbon saved
        const wasteSaved = Math.round(config.waste * months);
        const carbonSaved = (config.carbon * months).toFixed(1);
        
        // Display with values
        if (calcSavings) calcSavings.innerText = `NT$ ${savings.toLocaleString()}`;
        if (calcWaste) calcWaste.innerText = `${wasteSaved.toLocaleString()} g`;
        if (calcCarbon) calcCarbon.innerText = `${carbonSaved} kg CO2e`;
    };
    
    if (calcPlan) calcPlan.addEventListener('change', updateCalculator);
    if (calcDuration) calcDuration.addEventListener('input', updateCalculator);
    
    // Initial run
    updateCalculator();


    // === 10. Contact Form Submission ===
    const contactForm = document.getElementById('contact-form');
    const contactSuccess = document.getElementById('contact-success');
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('.btn-submit');
            const originalHtml = submitBtn.innerHTML;
            
            // Loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> 傳送中...';
            
            setTimeout(() => {
                // Success state
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalHtml;
                
                if (contactSuccess) {
                    contactSuccess.style.display = 'block';
                    // Reset form
                    contactForm.reset();
                    // Fade out after 5s
                    setTimeout(() => {
                        contactSuccess.style.display = 'none';
                    }, 5000);
                }
            }, 1000);
        });
    }
});
