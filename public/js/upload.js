// Valentine's Upload Page JavaScript

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const uploadForm = document.getElementById('uploadForm');
    const mediaInput = document.getElementById('mediaInput');
    const fileUploadArea = document.getElementById('fileUploadArea');
    const previewContainer = document.getElementById('previewContainer');
    const imagePreview = document.getElementById('imagePreview');
    const videoPreview = document.getElementById('videoPreview');
    const removeFileBtn = document.getElementById('removeFile');
    const questionsContainer = document.getElementById('questionsContainer');
    const addQuestionBtn = document.getElementById('addQuestion');
    const submitBtn = document.getElementById('submitBtn');
    const resultSection = document.getElementById('resultSection');
    const shareableLink = document.getElementById('shareableLink');
    const copyLinkBtn = document.getElementById('copyLink');

    let selectedFile = null;
    let questionCount = 1;
    const MAX_QUESTIONS = 5;

    // Add floating hearts animation
    createFloatingHearts();

    // File Upload Handling
    mediaInput.addEventListener('change', handleFileSelect);
    removeFileBtn.addEventListener('click', removeFile);

    // Drag and drop support
    fileUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        fileUploadArea.style.borderColor = 'var(--deep-pink)';
        fileUploadArea.style.background = '#fff0f3';
    });

    fileUploadArea.addEventListener('dragleave', () => {
        fileUploadArea.style.borderColor = 'var(--soft-pink)';
        fileUploadArea.style.background = 'var(--cream)';
    });

    fileUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        fileUploadArea.style.borderColor = 'var(--soft-pink)';
        fileUploadArea.style.background = 'var(--cream)';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            mediaInput.files = files;
            handleFileSelect({ target: mediaInput });
        }
    });

    function handleFileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
            alert('Please select an image or video file!');
            return;
        }

        // Validate file size (500MB max)
        if (file.size > 500 * 1024 * 1024) {
            alert('File size must be less than 500MB!');
            return;
        }

        selectedFile = file;
        showPreview(file);
    }

    function showPreview(file) {
        fileUploadArea.style.display = 'none';
        previewContainer.style.display = 'block';

        if (file.type.startsWith('image/')) {
            imagePreview.style.display = 'block';
            videoPreview.style.display = 'none';
            imagePreview.src = URL.createObjectURL(file);
        } else if (file.type.startsWith('video/')) {
            imagePreview.style.display = 'none';
            videoPreview.style.display = 'block';
            videoPreview.src = URL.createObjectURL(file);
        }
    }

    function removeFile() {
        selectedFile = null;
        mediaInput.value = '';
        previewContainer.style.display = 'none';
        fileUploadArea.style.display = 'block';
        imagePreview.src = '';
        videoPreview.src = '';
    }

    // Questions Management
    addQuestionBtn.addEventListener('click', () => {
        if (questionCount >= MAX_QUESTIONS) {
            alert(`You can only add up to ${MAX_QUESTIONS} questions!`);
            return;
        }
        addQuestionField();
    });

    function addQuestionField() {
        questionCount++;
        const questionRow = document.createElement('div');
        questionRow.className = 'question-row';
        questionRow.innerHTML = `
            <input type="text" class="question-input" placeholder="Enter your question">
            <button type="button" class="remove-question">✕</button>
        `;

        questionRow.querySelector('.remove-question').addEventListener('click', () => {
            if (questionCount > 1) {
                questionRow.remove();
                questionCount--;
                updateRemoveButtons();
            }
        });

        questionsContainer.appendChild(questionRow);
        updateRemoveButtons();
    }

    function updateRemoveButtons() {
        const removeButtons = document.querySelectorAll('.remove-question');
        removeButtons.forEach(btn => {
            btn.style.display = questionCount > 1 ? 'block' : 'none';
        });
    }

    // Initialize first remove button
    updateRemoveButtons();

    // Form Submission
    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!selectedFile) {
            alert('Please select a photo or video!');
            return;
        }

        const senderName = document.getElementById('senderName').value.trim();
        const recipientName = document.getElementById('recipientName').value.trim();

        if (!senderName || !recipientName) {
            alert('Please enter both names!');
            return;
        }

        // Collect questions
        const questions = [];
        document.querySelectorAll('.question-input').forEach(input => {
            const value = input.value.trim();
            if (value) {
                questions.push(value);
            }
        });

        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.querySelector('.btn-text').style.display = 'none';
        submitBtn.querySelector('.btn-loading').style.display = 'block';

        try {
            // Create form data
            const formData = new FormData();
            formData.append('media', selectedFile);
            formData.append('senderName', senderName);
            formData.append('recipientName', recipientName);
            formData.append('questions', JSON.stringify(questions));

            // Upload to server
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                // Show result
                shareableLink.value = data.shareableLink;
                resultSection.style.display = 'block';
                
                // Scroll to result
                resultSection.scrollIntoView({ behavior: 'smooth' });
                
                // Add celebration animation
                createCelebration();
            } else {
                alert(data.error || 'Failed to create link. Please try again.');
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('An error occurred. Please try again.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.querySelector('.btn-text').style.display = 'block';
            submitBtn.querySelector('.btn-loading').style.display = 'none';
        }
    });

    // Copy Link Functionality
    copyLinkBtn.addEventListener('click', () => {
        shareableLink.select();
        shareableLink.setSelectionRange(0, 99999);
        
        navigator.clipboard.writeText(shareableLink.value).then(() => {
            copyLinkBtn.textContent = '✅ Copied!';
            setTimeout(() => {
                copyLinkBtn.textContent = '📋 Copy';
            }, 2000);
        });
    });

    // Create floating hearts background
    function createFloatingHearts() {
        const heartCount = 15;
        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement('div');
            heart.className = 'heart';
            heart.textContent = '💕';
            heart.style.left = Math.random() * 100 + 'vw';
            heart.style.animationDelay = Math.random() * 10 + 's';
            heart.style.animationDuration = (8 + Math.random() * 4) + 's';
            document.body.appendChild(heart);
        }
    }

    // Celebration animation
    function createCelebration() {
        const colors = ['💕', '💖', '💗', '✨', '🌸', '💝'];
        for (let i = 0; i < 30; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.textContent = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.position = 'fixed';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.top = '100vh';
                confetti.style.fontSize = (20 + Math.random() * 20) + 'px';
                confetti.style.animation = `float ${3 + Math.random() * 2}s ease-in forwards`;
                confetti.style.zIndex = '9999';
                document.body.appendChild(confetti);

                setTimeout(() => confetti.remove(), 5000);
            }, i * 100);
        }
    }
});
