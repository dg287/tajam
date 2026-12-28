document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('header');
    const nav = header?.querySelector('nav');
    if (!header || !nav) return;

    // 접근성 연결용 ID 지정
    if (!nav.id) {
        nav.id = 'mobile-gnb-panel';
    }

    // 햄버거 버튼 동적 생성 및 헤더 우측 삽입
    const menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.setAttribute('data-menu-toggle', '');
    menuBtn.setAttribute('aria-label', '메뉴 열기');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-controls', nav.id);
    menuBtn.innerHTML = '<span></span><span></span><span></span>';

    header.appendChild(menuBtn);

    const openMenu = () => {
        nav.classList.add('is-open');
        menuBtn.classList.add('is-active');
        menuBtn.setAttribute('aria-expanded', 'true');
        menuBtn.setAttribute('aria-label', '메뉴 닫기');
    };

    const closeMenu = () => {
        nav.classList.remove('is-open');
        menuBtn.classList.remove('is-active');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', '메뉴 열기');
    };

    // 1. 햄버거 버튼 클릭 토글
    menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        nav.classList.contains('is-open') ? closeMenu() : openMenu();
    });

    // 2. 메뉴 항목 클릭 시 패널 닫기
    nav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            closeMenu();
        });
    });

    // 3. 패널 및 버튼 바깥 영역 클릭 시 닫기
    document.addEventListener('click', (e) => {
        if (!nav.classList.contains('is-open')) return;
        if (!nav.contains(e.target) && !menuBtn.contains(e.target)) {
            closeMenu();
        }
    });

    // 4. ESC 키 입력 시 닫고 버튼으로 포커스 복귀
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) {
            closeMenu();
            menuBtn.focus();
        }
    });

    // 5. 768px 이상(태블릿/데스크톱)으로 리사이즈 시 열림 상태 초기화
    window.addEventListener('resize', () => {
        if (window.innerWidth > 767 && nav.classList.contains('is-open')) {
            closeMenu();
        }
    });
});

document.addEventListener('DOMContentLoaded', () => {
    const homeSection = document.querySelector('#home');
    if (!homeSection) return;

    const slides = homeSection.querySelectorAll('ul > li');
    const slideList = homeSection.querySelector('ul');
    const pagination = homeSection.querySelector('nav');
    const dots = homeSection.querySelectorAll('nav ol button');

    if (slides.length === 0 || slides.length !== dots.length) return;

    let currentIndex = 0;
    let autoPlayTimer = null;
    const INTERVAL_MS = 5000;

    // 특정 번호 슬라이드 활성화
    const goToSlide = (index) => {
        const targetIndex = (index + slides.length) % slides.length;
        if (targetIndex === currentIndex && slides[targetIndex].classList.contains('is-active')) {
            return;
        }

        slides.forEach((slide, i) => {
            const isTarget = i === targetIndex;
            slide.classList.toggle('is-active', isTarget);
            slide.setAttribute('aria-hidden', String(!isTarget));
        });

        dots.forEach((dot, i) => {
            if (i === targetIndex) {
                dot.setAttribute('aria-current', 'true');
            } else {
                dot.removeAttribute('aria-current');
            }
        });

        currentIndex = targetIndex;
    };

    // 자동 넘김 정지 (중복 타이머 원천 차단)
    const stopAutoPlay = () => {
        if (autoPlayTimer !== null) {
            clearInterval(autoPlayTimer);
            autoPlayTimer = null;
        }
    };

    // 자동 넘김 시작
    const startAutoPlay = () => {
        stopAutoPlay();
        autoPlayTimer = setInterval(() => {
            goToSlide(currentIndex + 1);
        }, INTERVAL_MS);
    };

    // 사용자 클릭 시 타이머 리셋 (누르자마자 바로 넘어가는 현상 방지)
    const resetAutoPlay = () => {
        stopAutoPlay();
        startAutoPlay();
    };

    // 1. 인디케이터 점 클릭 시 해당 슬라이드로 전환
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            goToSlide(index);
            resetAutoPlay();
        });
    });

    // 2. 텍스트/버튼 또는 페이지네이션에 마우스 올리거나 포커스 시 일시정지
    [slideList, pagination].forEach((el) => {
        if (!el) return;
        el.addEventListener('mouseenter', stopAutoPlay);
        el.addEventListener('mouseleave', startAutoPlay);
        el.addEventListener('focusin', stopAutoPlay);
        el.addEventListener('focusout', startAutoPlay);
    });

    // 3. 다른 브라우저 탭으로 이동했다가 돌아올 때 타이머 꼬임 방지
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopAutoPlay();
        } else {
            startAutoPlay();
        }
    });

    // 초기 상태 동기화 및 자동 넘김 시작
    goToSlide(0);
    startAutoPlay();
});

document.addEventListener('DOMContentLoaded', () => {
    const peopleSection = document.querySelector('#people-say');
    if (!peopleSection) return;

    const figure = peopleSection.querySelector('ul > li figure');
    const quoteEl = figure?.querySelector('blockquote p');
    const nameEl = figure?.querySelector('figcaption strong');
    const roleEl = figure?.querySelector('figcaption span');
    const nav = peopleSection.querySelector('nav');

    if (!figure || !quoteEl || !nameEl || !roleEl || !nav) return;

    const prevBtn = nav.querySelector('button[aria-label="이전 추천사"]');
    const nextBtn = nav.querySelector('button[aria-label="다음 추천사"]');
    const avatarButtons = nav.querySelectorAll('ol button');

    if (avatarButtons.length === 0) return;

    // 5명분 후기 데이터 (3번째는 기존 HTML에 있는 JANE GALADRIEL 원문 그대로 유지)
    const reviews = [
        {
            quote:
                'Working with Tajam completely elevated how our customers experience our flagship web platform. ' +
                'Their design team took the time to understand our product roadmap and translated complex workflows ' +
                'into an effortless interface. Since launch, our user engagement and conversion metrics have grown ' +
                'steadily every single month.',
            name: 'MICHAEL CHEN',
            role: 'PRODUCT DIRECTOR',
        },
        {
            quote:
                'From the very first discovery workshop to the final pixel, the attention to detail was extraordinary. ' +
                'They did not just deliver a website; they crafted a cohesive visual identity that reflects who we ' +
                'truly are. Every interaction feels intentional, balanced, and deeply aligned with our brand story.',
            name: 'SOFIA MARTINEZ',
            role: 'BRAND STRATEGIST',
        },
        {
            quote: quoteEl.textContent.trim().replace(/\s+/g, ' '),
            name: nameEl.textContent.trim(),
            role: roleEl.textContent.trim(),
        },
        {
            quote:
                'We needed a responsive campaign site under a tight deadline without compromising visual quality or ' +
                'speed. Tajam delivered clean, scalable front-end architecture and smooth animations across desktop ' +
                'and mobile alike. Their communication was transparent, proactive, and remarkably reliable.',
            name: 'DAVID KIM',
            role: 'HEAD OF MARKETING',
        },
        {
            quote:
                'Rarely do you find a creative studio that balances bold aesthetics with rock-solid engineering so ' +
                'naturally. Their collaborative approach made every review cycle productive and inspiring. Our team ' +
                'could not be happier with the final result, and we look forward to building more together.',
            name: 'CLAIRE BENNETT',
            role: 'CREATIVE LEAD',
        },
    ];

    // 초기 선택된 아바타(aria-current="true") 기준으로 시작 인덱스 설정
    let currentIndex = Array.from(avatarButtons).findIndex(
        (btn) => btn.getAttribute('aria-current') === 'true'
    );
    if (currentIndex === -1) currentIndex = 0;

    let fadeTimer = null;

    const updateActiveAvatar = (targetIndex) => {
        avatarButtons.forEach((btn, i) => {
            const isTarget = i === targetIndex;
            btn.classList.toggle('is-active', isTarget);
            if (isTarget) {
                btn.setAttribute('aria-current', 'true');
            } else {
                btn.removeAttribute('aria-current');
            }
        });
    };

    const goToReview = (index) => {
        const targetIndex = (index + reviews.length) % reviews.length;
        if (targetIndex === currentIndex) return;

        currentIndex = targetIndex;
        updateActiveAvatar(targetIndex);

        // 빠르게 연속 클릭해도 텍스트가 꼬이지 않도록 이전 타이머 취소
        if (fadeTimer !== null) {
            clearTimeout(fadeTimer);
        }

        figure.classList.add('is-fading');
        fadeTimer = setTimeout(() => {
            const item = reviews[targetIndex];
            quoteEl.textContent = item.quote;
            nameEl.textContent = item.name;
            roleEl.textContent = item.role;
            figure.classList.remove('is-fading');
            fadeTimer = null;
        }, 220);
    };

    // 1. 프로필 사진 클릭 시 해당 인물 후기로 전환
    avatarButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            goToReview(index);
        });
    });

    // 2. 좌·우 화살표 클릭 시 순환 이동 (1번 <-> 5번)
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            goToReview(currentIndex - 1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            goToReview(currentIndex + 1);
        });
    }

    // 초기 상태 동기화
    updateActiveAvatar(currentIndex);
});

document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.querySelector('#contact form');
    if (!contactForm) return;

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const defaultBtnText = submitBtn ? submitBtn.textContent : 'SUBMIT';

    // 안내 메시지 요소 동적 생성 (HTML 구조 무손상 + 스크린 리더 대응)
    const statusMsg = document.createElement('p');
    statusMsg.className = 'form-status';
    statusMsg.setAttribute('role', 'status');
    statusMsg.setAttribute('aria-live', 'polite');
    contactForm.appendChild(statusMsg);

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        statusMsg.textContent = '';
        statusMsg.classList.remove('is-success', 'is-error');

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'SENDING...';
        }

        try {
            const response = await fetch(contactForm.action, {
                method: contactForm.method || 'POST',
                body: new FormData(contactForm),
                headers: {
                    Accept: 'application/json',
                },
            });

            if (response.ok) {
                contactForm.reset();
                statusMsg.textContent = '메시지가 성공적으로 전송되었습니다. 빠른 시일 내에 답변드리겠습니다.';
                statusMsg.classList.add('is-success');
            } else {
                const data = await response.json().catch(() => null);
                const errorText = data?.errors?.map((err) => err.message).join(', ');
                statusMsg.textContent = errorText || '전송에 실패했습니다. 입력 내용을 확인 후 다시 시도해 주세요.';
                statusMsg.classList.add('is-error');
            }
        } catch (error) {
            statusMsg.textContent = '네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
            statusMsg.classList.add('is-error');
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = defaultBtnText;
            }
        }
    });
});