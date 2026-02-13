// Valentine's Reveal Page JavaScript

document.addEventListener('DOMContentLoaded', () => {
    // Get reveal ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const revealId = urlParams.get('id');

    // DOM Elements
    const loadingContainer = document.querySelector('.loading-container');
    const errorContainer = document.querySelector('.error-container');
    const introSection = document.querySelector('.intro-section');
    const questionsSection = document.querySelector('.questions-section');
    const revealSection = document.querySelector('.reveal-section');

    let revealData = null;
    let currentQuestionIndex = 0;

    // Add floating hearts
    createFloatingHearts();

    // Load reveal data
    if (!revealId) {
        showError('No reveal ID provided. Please check your link.');
        return;
    }

    loadRevealData(revealId);

    async function loadRevealData(id) {
        try {
            const response = await fetch(`/api/reveal/${id}`);
            
            if (!response.ok) {
                throw new Error('Reveal not found');
            }

            revealData = await response.json();
            
            if (revealData.questions && revealData.questions.length > 0) {
                // Show questions first
                showIntro();
            } else {
                // No questions, go directly to reveal
                showReveal();
            }
        } catch (error) {
            console.error('Error loading reveal:', error);
            showError('This reveal could not be found. The link may have expired.');
        }
    }

    function showLoading() {
        loadingContainer.style.display = 'block';
        errorContainer.style.display = 'none';
        introSection.style.display = 'none';
        questionsSection.style.display = 'none';
        revealSection.style.display = 'none';
    }

    function showError(message) {
        loadingContainer.style.display = 'none';
        errorContainer.style.display = 'block';
        introSection.style.display = 'none';
        questionsSection.style.display = 'none';
        revealSection.style.display = 'none';

        document.querySelector('.error-message').textContent = message;
    }

    function showIntro() {
        showLoading();
        
        // Update intro content
        document.getElementById('introTitle').textContent = `Hey ${revealData.recipientName}! 💕`;
        document.getElementById('fromName').textContent = revealData.senderName;
        
        // Hide loading, show intro
        setTimeout(() => {
            loadingContainer.style.display = 'none';
            introSection.style.display = 'block';
            introSection.classList.add('intro-section');
        }, 500);
    }

    // Start button handler
    const startBtn = document.getElementById('startBtn');
    if (startBtn) {
        startBtn.addEventListener('click', () => {
            if (revealData.questions && revealData.questions.length > 0) {
                showQuestions();
            } else {
                showReveal();
            }
        });
    }

    function showQuestions() {
        introSection.style.display = 'none';
        questionsSection.style.display = 'block';
        
        currentQuestionIndex = 0;
        displayCurrentQuestion();
    }

    function displayCurrentQuestion() {
        if (currentQuestionIndex >= revealData.questions.length) {
            // All questions answered, show reveal
            setTimeout(() => {
                showReveal();
            }, 500);
            return;
        }

        const questionCard = questionsSection.querySelector('.question-card');
        const questionNumber = questionCard.querySelector('.question-number');
        const questionText = questionCard.querySelector('.question-text');

        // Animate out
        questionCard.style.animation = 'cardExit 0.3s ease forwards';
        
        setTimeout(() => {
            questionNumber.textContent = `Question ${currentQuestionIndex + 1} of ${revealData.questions.length}`;
            questionText.textContent = revealData.questions[currentQuestionIndex];
            
            // Animate in
            questionCard.style.animation = 'cardEnter 0.6s ease forwards';
        }, 300);
    }

    // Answer button handlers
    const answerButtons = questionsSection.querySelectorAll('.answer-btn');
    answerButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentQuestionIndex++;
            displayCurrentQuestion();
        });
    });

    function showReveal() {
        questionsSection.style.display = 'none';
        revealSection.style.display = 'block';

        // Set up media
        const mediaContainer = revealSection.querySelector('.media-container');
        
        if (revealData.mediaType === 'video') {
            mediaContainer.innerHTML = `
                <video autoplay loop muted controls>
                    <source src="${revealData.mediaPath}" type="${revealData.mediaFileName.endsWith('.mp4') ? 'video/mp4' : 'video/webm'}">
                    Your browser does not support video playback.
                </video>
            `;
        } else {
            mediaContainer.innerHTML = `
                <img src="${revealData.mediaPath}" alt="Your Valentine's Surprise">
            `;
        }

        // Add celebration
        createCelebration();
    }

    // Create floating hearts
    function createFloatingHearts() {
        const heartCount = 20;
        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement('div');
            heart.className = 'heart';
            const hearts = ['💕', '💖', '💗', '💝', '💘', '🌸'];
            heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
            heart.style.left = Math.random() * 100 + 'vw';
            heart.style.animationDelay = Math.random() * 10 + 's';
            heart.style.animationDuration = (8 + Math.random() * 4) + 's';
            heart.style.fontSize = (15 + Math.random() * 15) + 'px';
            document.body.appendChild(heart);
        }
    }

    // Celebration animation
    function createCelebration() {
        const emojis = ['💕', '💖', '💗', '💝', '✨', '🌸', '❤️', '💘'];
        
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                confetti.style.position = 'fixed';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.top = '-50px';
                confetti.style.fontSize = (20 + Math.random() * 30) + 'px';
                confetti.style.animation = `celebrate ${3 + Math.random() * 2}s ease-in forwards`;
                confetti.style.zIndex = '9999';
                confetti.style.pointerEvents = 'none';
                document.body.appendChild(confetti);

                // Add celebration keyframes if not exists
                if (!document.getElementById('celebration-style')) {
                    const style = document.createElement('style');
                    style.id = 'celebration-style';
                    style.textContent = `
                        @keyframes celebrate {
                            0% {
                                transform: translateY(0) rotate(0deg) scale(0);
                                opacity: 1;
                            }
                            50% {
                                opacity: 1;
                            }
                            100% {
                                transform: translateY(100vh) rotate(720deg) scale(1);
                                opacity: 0;
                            }
                        }
                        @keyframes cardExit {
                            to {
                                opacity: 0;
                                transform: translateY(-30px) scale(0.95);
                            }
                        }
                    `;
                    document.head.appendChild(style);
                }

                setTimeout(() => confetti.remove(), 5000);
            }, i * 80);
        }
    }
});
