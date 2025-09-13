// Password Generator Application
class SecurePasswordGenerator {
    constructor() {
        this.config = {
            minLength: 8,
            maxLength: 64,
            defaultLength: 16,
            characterSets: {
                uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
                lowercase: "abcdefghijklmnopqrstuvwxyz", 
                numbers: "0123456789",
                symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?"
            },
            strengthLevels: {
                weak: { threshold: 30, color: "#ff4757", label: "Weak" }, // Neon Red
                fair: { threshold: 50, color: "#ffa502", label: "Fair" },  // Neon Orange
                good: { threshold: 70, color: "#f1c40f", label: "Good" }, // Yellow
                strong: { threshold: 90, color: "#2ed573", label: "Strong" }, // Brighter Green
                veryStrong: { threshold: 100, color: "#39ff14", label: "Very Strong" } // Neon Green
            }
        };

        this.currentPassword = '';
        this.history = this.loadHistory();
        this.isHistoryCollapsed = false; // Initial state for history panel

        // Wait for DOM to be fully loaded before initializing
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        this.initializeElements();
        this.bindEvents();
        this.updateHistoryDisplay();
        this.animatePageLoad();
        // Set initial state of history panel based on saved state or default
        const savedCollapsedState = localStorage.getItem('isHistoryCollapsed');
        if (savedCollapsedState !== null) {
            this.isHistoryCollapsed = JSON.parse(savedCollapsedState);
        } else {
            // Default to collapsed on small screens, expanded on large
            this.isHistoryCollapsed = window.innerWidth <= 900;
        }
        this.updateHistoryPanelState(); // Apply the state after init
    }

    initializeElements() {
        // Password display elements
        this.passwordDisplay = document.getElementById('passwordDisplay');
        this.copyBtn = document.getElementById('copyBtn');
        this.strengthBar = document.getElementById('strengthBar');
        this.strengthLabel = document.getElementById('strengthLabel');

        // Configuration elements
        this.lengthSlider = document.getElementById('lengthSlider');
        this.lengthValue = document.getElementById('lengthValue');
        this.generateBtn = document.getElementById('generateBtn');

        // Checkbox elements
        this.uppercaseCheck = document.getElementById('includeUppercase');
        this.lowercaseCheck = document.getElementById('includeLowercase');
        this.numbersCheck = document.getElementById('includeNumbers');
        this.symbolsCheck = document.getElementById('includeSymbols');

        // History elements
        this.historyPanel = document.getElementById('historyPanel');
        this.historyToggle = document.getElementById('historyToggle');
        this.historyList = document.getElementById('historyList');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');

        // Notification elements
        this.copyNotification = document.getElementById('copyNotification');
        this.errorMessage = document.getElementById('errorMessage');

        // Verify all elements exist
        const requiredElements = [
            'passwordDisplay', 'copyBtn', 'strengthBar', 'strengthLabel',
            'lengthSlider', 'lengthValue', 'generateBtn',
            'uppercaseCheck', 'lowercaseCheck', 'numbersCheck', 'symbolsCheck',
            'historyPanel', 'historyToggle', 'historyList', 'clearHistoryBtn',
            'copyNotification', 'errorMessage'
        ];

        for (let elementName of requiredElements) {
            if (!this[elementName]) {
                console.error(`Element ${elementName} not found`);
            }
        }
    }

    bindEvents() {
        // Length slider with proper event handling
        if (this.lengthSlider && this.lengthValue) {
            this.lengthSlider.addEventListener('input', (e) => {
                this.lengthValue.textContent = e.target.value;
                this.animateSliderValue();
            });

            // Also handle change event for better compatibility
            this.lengthSlider.addEventListener('change', (e) => {
                this.lengthValue.textContent = e.target.value;
            });
        }

        // Generate button with improved error handling
        if (this.generateBtn) {
            this.generateBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Generate button clicked');
                this.generatePassword();
            });
        }

        // Copy button
        if (this.copyBtn) {
            this.copyBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.copyToClipboard(this.currentPassword, 'Password copied to clipboard!');
            });
        }

        // History toggle with proper binding
        if (this.historyToggle) {
            this.historyToggle.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('History toggle clicked');
                this.toggleHistory();
            });
        }

        // Clear history
        if (this.clearHistoryBtn) {
            this.clearHistoryBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.clearHistory();
            });
        }

        // Checkbox validation
        const checkboxes = [this.uppercaseCheck, this.lowercaseCheck, this.numbersCheck, this.symbolsCheck];
        checkboxes.forEach(checkbox => {
            if (checkbox) {
                checkbox.addEventListener('change', (e) => this.validateCheckboxes(e));
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                this.generatePassword();
            }
            if (e.ctrlKey && e.key === 'c' && this.currentPassword) {
                e.preventDefault();
                this.copyToClipboard(this.currentPassword, 'Password copied to clipboard!');
            }
        });

        // Listen for window resize to adjust history panel state dynamically
        window.addEventListener('resize', () => {
            this.isHistoryCollapsed = window.innerWidth <= 900;
            this.updateHistoryPanelState();
        });
    }

    animatePageLoad() {
        // Stagger animation of elements
        const elements = document.querySelectorAll('.option-group, .password-section, .length-control');
        elements.forEach((element, index) => {
            element.style.animationDelay = `${index * 0.1}s`;
        });
    }

    animateSliderValue() {
        if (this.lengthValue) {
            this.lengthValue.style.transform = 'scale(1.2)';
            this.lengthValue.style.color = '#39ff14'; // Neon Green
            this.lengthValue.style.transition = 'all 0.2s ease';
            
            setTimeout(() => {
                this.lengthValue.style.transform = 'scale(1)';
                this.lengthValue.style.color = 'var(--color-green-neon)'; // Revert to CSS variable
            }, 200);
        }
    }

    validateCheckboxes(event) {
        const checkboxes = [this.uppercaseCheck, this.lowercaseCheck, this.numbersCheck, this.symbolsCheck];
        const checkedBoxes = checkboxes.filter(cb => cb && cb.checked);

        if (checkedBoxes.length === 0) {
            // Prevent unchecking the last checkbox
            if (event && event.target) {
                event.target.checked = true;
            }
            this.showError('At least one character type must be selected');
            return false;
        }
        this.errorMessage.classList.remove('show'); // Hide error if valid
        return true;
    }

    generatePassword() {
        console.log('Starting password generation...');
        
        if (!this.validateCheckboxes()) {
            console.log('Checkbox validation failed');
            return;
        }

        // Show generating animation
        if (this.generateBtn) {
            this.generateBtn.classList.add('generating');
            const btnText = this.generateBtn.querySelector('.btn-text');
            if (btnText) {
                btnText.textContent = 'GENERATING...';
            }
        }

        // Use setTimeout to allow UI to update
        setTimeout(() => {
            try {
                const length = this.lengthSlider ? parseInt(this.lengthSlider.value) : 16;
                console.log('Password length:', length);
                
                const characterSet = this.buildCharacterSet();
                console.log('Character set length:', characterSet.length);
                
                if (characterSet.length === 0) {
                    throw new Error('No character types selected');
                }

                const password = this.createSecurePassword(length, characterSet);
                console.log('Password generated successfully');
                
                this.currentPassword = password;
                
                this.displayPasswordWithAnimation(password);
                this.updatePasswordStrength(password);
                this.addToHistory(password);
                
                if (this.copyBtn) {
                    this.copyBtn.disabled = false;
                }

            } catch (error) {
                console.error('Password generation error:', error);
                this.showError('Failed to generate password: ' + error.message);
            } finally {
                // Reset button
                if (this.generateBtn) {
                    this.generateBtn.classList.remove('generating');
                    const btnText = this.generateBtn.querySelector('.btn-text');
                    if (btnText) {
                        btnText.textContent = 'GENERATE PASSWORD';
                    }
                }
            }
        }, 100);
    }

    buildCharacterSet() {
        let characterSet = '';
        
        if (this.uppercaseCheck && this.uppercaseCheck.checked) {
            characterSet += this.config.characterSets.uppercase;
        }
        if (this.lowercaseCheck && this.lowercaseCheck.checked) {
            characterSet += this.config.characterSets.lowercase;
        }
        if (this.numbersCheck && this.numbersCheck.checked) {
            characterSet += this.config.characterSets.numbers;
        }
        if (this.symbolsCheck && this.symbolsCheck.checked) {
            characterSet += this.config.characterSets.symbols;
        }

        return characterSet;
    }

    createSecurePassword(length, characterSet) {
        // Use Web Crypto API for secure randomness
        const array = new Uint32Array(length);
        window.crypto.getRandomValues(array);
        
        let password = '';
        for (let i = 0; i < length; i++) {
            password += characterSet[array[i] % characterSet.length];
        }

        // Ensure password contains at least one character from each selected type
        password = this.ensureCharacterVariety(password, characterSet);
        
        return password;
    }

    ensureCharacterVariety(password, fullCharacterSet) {
        const requiredSets = [];
        const passwordArray = password.split('');

        if (this.uppercaseCheck && this.uppercaseCheck.checked) {
            requiredSets.push(this.config.characterSets.uppercase);
        }
        if (this.lowercaseCheck && this.lowercaseCheck.checked) {
            requiredSets.push(this.config.characterSets.lowercase);
        }
        if (this.numbersCheck && this.numbersCheck.checked) {
            requiredSets.push(this.config.characterSets.numbers);
        }
        if (this.symbolsCheck && this.symbolsCheck.checked) {
            requiredSets.push(this.config.characterSets.symbols);
        }

        // Check if password contains at least one character from each required set
        requiredSets.forEach((set) => {
            const hasChar = passwordArray.some(char => set.includes(char));
            if (!hasChar) {
                // Replace a random character with one from the missing set
                const randomIndex = Math.floor(Math.random() * passwordArray.length);
                const setArray = new Uint32Array(1);
                window.crypto.getRandomValues(setArray);
                const randomChar = set[setArray[0] % set.length];
                passwordArray[randomIndex] = randomChar;
            }
        });

        return passwordArray.join('');
    }

    displayPasswordWithAnimation(password) {
        if (!this.passwordDisplay) return;
        
        const display = this.passwordDisplay;
        display.innerHTML = '';
        display.classList.add('typing');
        display.classList.remove('placeholder-text'); // Remove placeholder class

        let index = 0;
        const typeChar = () => {
            if (index < password.length) {
                display.textContent += password[index];
                index++;
                setTimeout(typeChar, 50); // 50ms per character
            } else {
                display.classList.remove('typing');
            }
        };

        typeChar();
    }

    calculatePasswordStrength(password) {
        let score = 0;

        // Length scoring
        if (password.length >= 8) score += 20;
        if (password.length >= 12) score += 10;
        if (password.length >= 16) score += 10;
        if (password.length >= 20) score += 10;

        // Character variety scoring
        if (/[a-z]/.test(password)) score += 10;
        if (/[A-Z]/.test(password)) score += 10;
        if (/[0-9]/.test(password)) score += 10;
        if (/[^A-Za-z0-9]/.test(password)) score += 15;

        // Pattern checks
        if (!/(.)\1{2,}/.test(password)) score += 10; // No repeated characters
        if (!/012|123|234|345|456|567|678|789|890|abc|bcd|cde/.test(password.toLowerCase())) {
            score += 5; // No common sequences
        }

        return Math.min(score, 100);
    }

    updatePasswordStrength(password) {
        if (!this.strengthBar || !this.strengthLabel) return;
        
        const strength = this.calculatePasswordStrength(password);
        const strengthInfo = this.getStrengthInfo(strength);

        // Animate strength bar
        this.strengthBar.style.width = '0%';
        this.strengthBar.style.backgroundColor = strengthInfo.color;
        
        setTimeout(() => {
            this.strengthBar.style.width = strength + '%';
        }, 100);

        // Update label with animation
        this.strengthLabel.style.opacity = '0';
        setTimeout(() => {
            this.strengthLabel.textContent = strengthInfo.label;
            this.strengthLabel.style.color = strengthInfo.color;
            this.strengthLabel.style.opacity = '1';
        }, 200);
    }

    getStrengthInfo(score) {
        if (score >= this.config.strengthLevels.veryStrong.threshold) {
            return this.config.strengthLevels.veryStrong;
        } else if (score >= this.config.strengthLevels.strong.threshold) {
            return this.config.strengthLevels.strong;
        } else if (score >= this.config.strengthLevels.good.threshold) {
            return this.config.strengthLevels.good;
        } else if (score >= this.config.strengthLevels.fair.threshold) {
            return this.config.strengthLevels.fair;
        }
        return this.config.strengthLevels.weak;
    }

    async copyToClipboard(text, message) {
        if (!text) return;

        try {
            await navigator.clipboard.writeText(text);
            // Only animate the main copy button if it's the current password being copied
            if (text === this.currentPassword && this.copyBtn) {
                this.copyBtn.classList.add('copying');
                setTimeout(() => {
                    if (this.copyBtn) {
                        this.copyBtn.classList.remove('copying');
                    }
                }, 600);
            }
            this.showNotification(message);
            
        } catch (error) {
            // Fallback for older browsers
            this.fallbackCopyToClipboard(text, message);
        }
    }

    fallbackCopyToClipboard(text, message) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showNotification(message);
        } catch (error) {
            this.showError('Failed to copy password');
        }
        
        document.body.removeChild(textArea);
    }

    addToHistory(password) {
        const historyItem = {
            password: password,
            timestamp: new Date().toLocaleString(),
            strength: this.calculatePasswordStrength(password)
        };

        this.history.unshift(historyItem);
        
        // Limit history to 20 items
        if (this.history.length > 20) {
            this.history = this.history.slice(0, 20);
        }

        this.saveHistory();
        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        if (!this.historyList) return;
        
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<div class="history-empty"><p>No passwords generated yet</p></div>';
            return;
        }

        this.historyList.innerHTML = this.history.map((item, index) => {
            const strengthInfo = this.getStrengthInfo(item.strength);
            return `
                <div class="history-item" data-index="${index}">
                    <div class="history-password">${this.maskPassword(item.password)}</div>
                    <div class="history-details">
                        <div class="history-timestamp">
                            ${item.timestamp} • 
                            <span style="color: ${strengthInfo.color}">${strengthInfo.label}</span>
                        </div>
                        <button class="history-copy-btn" data-password="${item.password}" title="Copy password">📋</button>
                    </div>
                </div>
            `;
        }).join('');

        // Add click events to history items (for loading) and copy buttons
        this.historyList.querySelectorAll('.history-item').forEach((item) => {
            const passwordDiv = item.querySelector('.history-password');
            const copyButton = item.querySelector('.history-copy-btn');

            if (passwordDiv) {
                passwordDiv.addEventListener('click', () => {
                    const index = parseInt(item.getAttribute('data-index'));
                    this.loadFromHistory(index);
                });
            }

            if (copyButton) {
                copyButton.addEventListener('click', (e) => {
                    e.stopPropagation(); // Prevent loading password when clicking copy
                    const passwordToCopy = copyButton.getAttribute('data-password');
                    this.copyToClipboard(passwordToCopy, 'Password from history copied!');
                });
            }
        });
    }

    loadFromHistory(index) {
        if (index >= 0 && index < this.history.length) {
            this.currentPassword = this.history[index].password;
            this.displayPasswordWithAnimation(this.currentPassword); // Use animation
            this.updatePasswordStrength(this.currentPassword);
            if (this.copyBtn) {
                this.copyBtn.disabled = false;
            }
            this.showNotification('Password loaded from history');
        }
    }

    maskPassword(password) {
        if (password.length <= 8) {
            return password;
        }
        // Mask middle part, show first 4 and last 4
        const start = password.substring(0, 4);
        const end = password.substring(password.length - 4);
        const maskedLength = password.length - 8;
        return start + '●'.repeat(maskedLength > 0 ? maskedLength : 0) + end;
    }

    toggleHistory() {
        if (!this.historyPanel) return;
        
        this.isHistoryCollapsed = !this.isHistoryCollapsed;
        console.log('Toggling history, collapsed:', this.isHistoryCollapsed);
        this.updateHistoryPanelState();
        this.saveHistoryCollapsedState();
    }

    updateHistoryPanelState() {
        if (this.historyPanel) {
            this.historyPanel.classList.toggle('collapsed', this.isHistoryCollapsed);
            // Change toggle icon based on state (can be done with CSS too)
            const toggleIcon = this.historyToggle.querySelector('.toggle-icon');
            if (toggleIcon) {
                if (window.innerWidth <= 900) { // Mobile view
                    toggleIcon.style.transform = this.isHistoryCollapsed ? 'rotate(0deg)' : 'rotate(-90deg)';
                } else { // Desktop view
                    toggleIcon.style.transform = this.isHistoryCollapsed ? 'rotate(180deg)' : 'rotate(0deg)';
                }
            }
        }
    }

    saveHistoryCollapsedState() {
        try {
            localStorage.setItem('isHistoryCollapsed', JSON.stringify(this.isHistoryCollapsed));
        } catch (error) {
            console.warn('Failed to save history collapsed state:', error);
        }
    }

    clearHistory() {
        if (this.history.length === 0) return;

        if (confirm('Are you sure you want to clear all password history? This cannot be undone.')) {
            this.history = [];
            this.saveHistory();
            this.updateHistoryDisplay();
            this.showNotification('Password history cleared');
            // Reset main password display if current one was from history
            if (this.passwordDisplay && !this.currentPassword) { // If there's no current password
                 this.passwordDisplay.innerHTML = '<span class="placeholder-text">Click "Generate Password" to create a secure password</span>';
                 this.strengthLabel.textContent = 'No password generated';
                 this.strengthBar.style.width = '0%';
                 this.copyBtn.disabled = true;
            }
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('passwordHistory');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.warn('Failed to load password history:', error);
            return [];
        }
    }

    saveHistory() {
        try {
            localStorage.setItem('passwordHistory', JSON.stringify(this.history));
        } catch (error) {
            console.warn('Failed to save password history:', error);
        }
    }

    showNotification(message) {
        if (!this.copyNotification) return;
        
        const textElement = this.copyNotification.querySelector('.notification-text');
        if (textElement) {
            textElement.textContent = message;
        }
        this.copyNotification.classList.add('show');
        
        setTimeout(() => {
            this.copyNotification.classList.remove('show');
        }, 3000);
    }

    showError(message) {
        if (!this.errorMessage) return;
        
        const textElement = this.errorMessage.querySelector('.error-text');
        if (textElement) {
            textElement.textContent = message;
        }
        this.errorMessage.classList.add('show');
        
        setTimeout(() => {
            this.errorMessage.classList.remove('show');
        }, 4000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check for Web Crypto API support
    if (!window.crypto || !window.crypto.getRandomValues) {
        document.body.innerHTML = `
            <div style="display: flex; justify-content: center; align-items: center; height: 100vh; text-align: center; color: #ff4757; background-color: #1a1a2e; flex-direction: column; padding: 20px;">
                <h2 style="font-size: 2em; margin-bottom: 1em;">Browser Not Supported</h2>
                <p style="font-size: 1.2em;">This application requires a modern browser with Web Crypto API support.</p>
                <p style="font-size: 1.2em;">Please update your browser or use a different one (e.g., Chrome, Firefox, Edge, Safari).</p>
                <p style="font-size: 0.9em; margin-top: 1.5em; color: #a0a0a0;">For security reasons, cryptographic operations are essential for this password generator.</p>
            </div>
        `;
        return;
    }

    // Initialize the password generator
    console.log('Initializing SecureGen Password Generator...');
    window.passwordGenerator = new SecurePasswordGenerator();
    
    // Add some helpful console messages for developers
    console.log('🔐 SecureGen Password Generator initialized');
    console.log('💡 Keyboard shortcuts:');
    console.log('   Ctrl+Enter: Generate password');
    console.log('   Ctrl+C: Copy password (when generated)');
});