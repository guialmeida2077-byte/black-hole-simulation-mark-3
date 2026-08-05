(function() {
            // Configurações do Canvas
            const canvas = document.getElementById("canvas");
            const ctx = canvas.getContext("2d");

            // Variáveis de Físicas e Constantes
            let x, y; // Posição central do buraco negro (dynamic on resize)
            let Raio; // Raio de Schwarzschild (dynamic on slider change)
            
            // Constantes do ambiente (mantidas do código original)
            const G = 0.5;
            const dt = 1;
            const c = 300;
            
            // Variáveis de Massa (transformadas em 'let' para serem atualizadas pelo slider)
            let M = 50 * 100000; // Massa real (fator de escala)
            let M_gravidade = M / 1000; // Massa usada para o cálculo da força gravitacional

            // Variáveis de Configuração Dinâmica para a Interface
            const config = {
                diskColor: "#0096ff",
                particleCount: 20000,
                particleRadius: 2,
                diskMaxRange: 1000,
            };

            let disco = [];
            let estrelas = [];

            // --- Funções de Inicialização e Cálculo ---

            // Inicializa o tamanho da tela e o centro
            function initCanvas() {
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
                x = canvas.width / 2;
                y = canvas.height / 2;
            }

            // Recalcula o Raio de Schwarzschild com base na massa do slider
            function calculateRadius(sliderMassValue) {
                // Fator de escala base para a massa
                const MASS_FACTOR_BASE = 100000; 
                
                // M agora é dinâmico, baseado no slider (mantendo o nome 'M')
                M = sliderMassValue * MASS_FACTOR_BASE;
                // M_gravidade é a massa usada para a força gravitacional (mantendo o nome 'M_gravidade')
                M_gravidade = M / 1000; 

                // Fórmula do Raio de Schwarzschild (agora dinâmico, mantendo o nome 'Raio')
                Raio = (3 * G * M) / (c ** 2);
            }

            // gerar fundo de estrelas (mantendo o nome 'estrelas')
            function generateStars() {
                estrelas = [];
                for (let i = 0; i < 1000; i++) {
                    estrelas.push({
                        x: Math.random() * canvas.width,
                        y: Math.random() * canvas.height,
                        r: Math.random() * 1.5
                    });
                }
            }

            // Gera/Reinicia o Disco de Acreção
            function setupDisk() {
                disco = [];
                // Recalcula o raio antes de gerar o disco
                calculateRadius(document.getElementById("massSlider").value);

                const R_min = Raio * 1.5; // Inicia um pouco fora do horizonte
                const R_max = config.diskMaxRange;
                const discoCount = config.particleCount; // Mantendo o nome 'discoCount'

                for (let i = 0; i < discoCount; i++) {
                    // distancia da "materia" do BLACKHOLE!
                    let r = R_min + Math.random() * R_max;
                    let angle = Math.random() * Math.PI * 2.5; // posicao angular
                    let px = x + Math.cos(angle) * r;
                    let py = y + Math.sin(angle) * r;

                    // velocidade tangencial para órbita circular
                    let v = Math.sqrt(G * M_gravidade / r);
                    let vx = -Math.sin(angle) * v;
                    let vy = Math.cos(angle) * v;

                    disco.push({ x: px, y: py, vx, vy, r: config.particleRadius, baseR: r });
                }
            }
            
            // --- Funções de Desenho ---

            function desenharFundo() { // Mantendo o nome 'desenharFundo'
                ctx.fillStyle = "black";
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                for (let e of estrelas) {
                    ctx.beginPath();
                    ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
                    ctx.fillStyle = "white";
                    ctx.fill();
                }
            }

            function animar() { // Mantendo o nome 'animar'
                desenharFundo();

                // círculo BLACK!/ horizonte de eventos
                ctx.shadowColor = "white";
                ctx.shadowBlur = 40;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 0;

                // A parte que desenha o buraco BLACK!!!
                ctx.beginPath();
                ctx.arc(x, y, Raio, 0, Math.PI * 2);
                ctx.fillStyle = "black";
                ctx.fill();

                // Reseta a sombra
                ctx.shadowColor = "rgba(0,0,0,0)";
                ctx.shadowBlur = 0;

                for (let p of disco) {
                    let dx = p.x - x;
                    let dy = p.y - y;
                    let r = Math.sqrt(dx * dx + dy * dy);

                    // Se a partícula estiver dentro do horizonte de eventos, bye bye
                    if (r < Raio) {
                        // Reposicionar a partícula fora do horizonte de eventos
                        let angle = Math.random() * Math.PI * 2;
                        p.x = x + (Raio + 10 + Math.random() * config.diskMaxRange) * Math.cos(angle);
                        p.y = y + (Raio + 10 + Math.random() * config.diskMaxRange) * Math.sin(angle);
                        p.vx = 0;
                        p.vy = 0;
                        p.baseR = Math.sqrt((p.x - x) ** 2 + (p.y - y) ** 2);
                        continue; // Pula o resto da iteração para esta partícula
                    }

                    // aceleração gravitacional (usa M_gravidade)
                    let a = G * M_gravidade / (r * r);
                    let ax = -a * dx / r;
                    let ay = -a * dy / r;

                    // atualizar velocidade
                    p.vx += ax * dt;
                    // atualizar velocidade
                    p.vy += ay * dt;

                    // atualizar posição
                    p.x += p.vx * dt;
                    // atualizar posição
                    p.y += p.vy * dt;

                    // cor azul/ em teoria "baseada na proximidade"
                    let intensidade = Math.min(1, (p.baseR / r) * 1.5);
                    const baseColor = config.diskColor.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
                    if (baseColor) {
                        const r_hex = parseInt(baseColor[1], 16);
                        const g_hex = parseInt(baseColor[2], 16);
                        const b_hex = parseInt(baseColor[3], 16);
                        
                        // Define a opacidade baseada na intensidade gravitacional
                        ctx.fillStyle = `rgba(${r_hex}, ${g_hex}, ${b_hex}, ${intensidade})`;
                    }


                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();
                }

                requestAnimationFrame(animar);
            }

            // --- Event Listeners dos Controles ---

            function setupListeners() {
                // Massa do Buraco Negro (Raio de Schwarzschild)
                document.getElementById("massSlider").addEventListener("input", function() {
                    document.getElementById("massValue").textContent = this.value;
                    calculateRadius(parseInt(this.value)); // Atualiza Raio, M, M_gravidade
                });

                // Cor do Disco
                document.getElementById("colorPicker").addEventListener("input", function() {
                    config.diskColor = this.value;
                });

                // Contagem de Partículas
                document.getElementById("countSlider").addEventListener("input", function() {
                    config.particleCount = parseInt(this.value);
                    document.getElementById("countValue").textContent = this.value;
                });

                // Tamanho da Partícula
                document.getElementById("particleRadiusSlider").addEventListener("input", function() {
                    config.particleRadius = parseFloat(this.value);
                    document.getElementById("particleRadiusValue").textContent = this.value;
                    // Atualiza o raio em todas as partículas existentes
                    disco.forEach(p => p.r = config.particleRadius); 
                });

                // Raio Máximo Inicial do Disco
                document.getElementById("diskRangeSlider").addEventListener("input", function() {
                    config.diskMaxRange = parseInt(this.value);
                    document.getElementById("diskRangeValue").textContent = this.value;
                });

                // Botão de Reiniciar (necessário para aplicar mudanças de contagem/raio do disco)
                document.getElementById("resetButton").addEventListener("click", function() {
                    // Atualiza a massa e o alcance máximo 
                    calculateRadius(parseInt(document.getElementById("massSlider").value));
                    config.diskMaxRange = parseInt(document.getElementById("diskRangeSlider").value);
                    
                    setupDisk();
                });

                // Gerencia o redimensionamento da janela
                window.addEventListener('resize', function() {
                    initCanvas();
                    generateStars();
                    setupDisk(); // Reposiciona o disco no novo centro
                });
            }

            // --- Inicialização Principal ---
            window.onload = function () {
                // Inicializa as variáveis de posição x, y
                initCanvas();
                // Calcula o Raio inicial, M e M_gravidade
                calculateRadius(parseInt(document.getElementById("massSlider").value));

                generateStars();
                setupListeners();
                setupDisk(); // Inicializa o disco
                animar(); // Inicia a animação
            }
        })();