// Aguarda o documento HTML ser completamente carregado
document.addEventListener('DOMContentLoaded', () => {

    // Região de feedback para leitores de tela
    const feedbackRegion = document.getElementById('a11y-feedback');

    // Função para anunciar mudanças
    function announceToScreenReader(message) {
        if (feedbackRegion) {
            feedbackRegion.textContent = message;
            // Limpa após um tempo para poder anunciar a mesma msg de novo
            setTimeout(() => {
                feedbackRegion.textContent = '';
            }, 1000);
        }
    }

    // --- 1. Lógica de Alto Contraste ---
    const contrastButton = document.getElementById('toggle-contrast');
    if (contrastButton) {
        const prefersContrast = localStorage.getItem('highContrast');
        if (prefersContrast === 'true') {
            document.body.classList.add('high-contrast');
            contrastButton.setAttribute('aria-pressed', 'true');
        }

        contrastButton.addEventListener('click', () => {
            document.body.classList.toggle('high-contrast');
            
            if (document.body.classList.contains('high-contrast')) {
                localStorage.setItem('highContrast', 'true');
                contrastButton.setAttribute('aria-pressed', 'true');
                announceToScreenReader('Alto contraste ativado');
            } else {
                localStorage.setItem('highContrast', 'false');
                contrastButton.setAttribute('aria-pressed', 'false');
                announceToScreenReader('Alto contraste desativado');
            }
        });
    }

    // --- 2. Lógica de Tamanho de Fonte ---
    const increaseFontButton = document.getElementById('increase-font');
    const decreaseFontButton = document.getElementById('decrease-font');
    const htmlElement = document.documentElement; 

    if (increaseFontButton && decreaseFontButton) {
        const fontSizes = [0.8, 1.0, 1.2, 1.4];
        const fontLabels = ["Pequena (80%)", "Padrão (100%)", "Grande (120%)", "Muito Grande (140%)"];
        let currentSizeIndex = 1; 

        const savedFontSizeIndex = localStorage.getItem('fontSizeIndex');
        if (savedFontSizeIndex !== null) {
            currentSizeIndex = parseInt(savedFontSizeIndex, 10);
            updateFontSize();
        }

        increaseFontButton.addEventListener('click', () => {
            if (currentSizeIndex < fontSizes.length - 1) {
                currentSizeIndex++;
                updateFontSize();
                announceToScreenReader(`Tamanho da fonte alterado para ${fontLabels[currentSizeIndex]}`);
            } else {
                announceToScreenReader('Tamanho máximo da fonte atingido');
            }
        });

        decreaseFontButton.addEventListener('click', () => {
            if (currentSizeIndex > 0) {
                currentSizeIndex--;
                updateFontSize();
                announceToScreenReader(`Tamanho da fonte alterado para ${fontLabels[currentSizeIndex]}`);
            } else {
                announceToScreenReader('Tamanho mínimo da fonte atingido');
            }
        });

        function updateFontSize() {
            const newSize = fontSizes[currentSizeIndex];
            htmlElement.style.fontSize = `${newSize}rem`;
            localStorage.setItem('fontSizeIndex', currentSizeIndex.toString());
        }
    }

    // --- 3. Lógica de Leitor de Texto (Text-to-Speech) ---
    const readButton = document.getElementById('read-article');
    const stopButton = document.getElementById('stop-article');
    const articleContent = document.querySelector('.news-article');

    if (readButton && stopButton && articleContent && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance();
        utterance.lang = 'pt-BR'; 
        utterance.text = articleContent.textContent; 

        utterance.onstart = () => {
            announceToScreenReader('Iniciando leitura do artigo');
        };

        utterance.onend = () => {
            readButton.style.display = 'inline-block';
            stopButton.style.display = 'none';
            announceToScreenReader('Fim da leitura do artigo');
        };

        readButton.addEventListener('click', () => {
            window.speechSynthesis.cancel(); 
            window.speechSynthesis.speak(utterance);
            readButton.style.display = 'none';
            stopButton.style.display = 'inline-block';
        });

        stopButton.addEventListener('click', () => {
            window.speechSynthesis.cancel(); 
            readButton.style.display = 'inline-block';
            stopButton.style.display = 'none';
            announceToScreenReader('Leitura interrompida');
        });

    } else if (readButton) {
        readButton.style.display = 'none';
    }

    // --- 4. Lógica de Controle por Voz (Speech Recognition) ---
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const voiceButton = document.getElementById('voice-control');
    
    if (SpeechRecognition && voiceButton) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'pt-BR'; 
        recognition.continuous = false; 
        recognition.interimResults = false; 

        voiceButton.addEventListener('click', () => {
            try {
                if(voiceButton.getAttribute('aria-pressed') === 'true') {
                   recognition.stop(); 
                } else {
                   recognition.start();
                }
            } catch(e) {
                console.error("Erro ao iniciar reconhecimento de voz:", e);
                voiceButton.setAttribute('aria-pressed', 'false');
            }
        });

        recognition.onstart = () => {
            voiceButton.classList.add('active');
            voiceButton.setAttribute('aria-pressed', 'true');
            announceToScreenReader('Controle por voz ativado, aguardando comando');
        };

        recognition.onend = () => {
            voiceButton.classList.remove('active');
            voiceButton.setAttribute('aria-pressed', 'false');
        };

        recognition.onresult = (event) => {
            const command = event.results[0][0].transcript.toLowerCase().trim();
            console.log("Comando recebido:", command);
            announceToScreenReader(`Comando recebido: ${command}`);
            handleVoiceCommand(command);
        };

        function handleVoiceCommand(command) {
            if (command.includes('home') || command.includes('início')) {
                announceToScreenReader('Navegando para a página inicial');
                window.location.href = 'index.html';
            }
            else if (command.includes('aumentar') || command.includes('fonte maior')) {
                const btn = document.getElementById('increase-font');
                if (btn) btn.click();
            } 
            else if (command.includes('diminuir') || command.includes('fonte menor')) {
                const btn = document.getElementById('decrease-font');
                if (btn) btn.click();
            } 
            else if (command.includes('contraste')) {
                const btn = document.getElementById('toggle-contrast');
                if (btn) btn.click();
            }
            else if (command.includes('ler') || command.includes('ouvir')) {
                const btn = document.getElementById('read-article');
                if (btn) btn.click();
            }
            else if (command.includes('parar') || command.includes('pausar')) {
                const btn = document.getElementById('stop-article');
                if (btn) btn.click();
            }
            else if (command.includes('primeira notícia') || command.includes('ler matéria')) {
                const firstNewsLink = document.querySelector('.news-card h2 a');
                if (firstNewsLink) {
                    announceToScreenReader('Abrindo primeira notícia');
                    firstNewsLink.click();
                }
            }
            else {
                console.warn("Comando não reconhecido:", command);
                announceToScreenReader('Comando não reconhecido');
            }
        }

    } else if (voiceButton) {
        voiceButton.style.display = 'none';
        console.warn("API de Reconhecimento de Voz não suportada neste navegador.");
    }

}); // Fim do 'DOMContentLoaded'