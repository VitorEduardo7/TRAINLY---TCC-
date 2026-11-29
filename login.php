<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Trainly - Entrar ou Cadastrar</title>
    <link rel="stylesheet" href="css/global.css">
    <link rel="stylesheet" href="css/login.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body>

    <div class="auth-container">
        <div class="auth-hero">
            <div class="hero-overlay"></div>
            <div class="hero-content">
                <a href="index.php" class="brand-logo dark"><img src="img/trainly-icon.png" alt="" class="auth-logo-img">Train<span>ly</span></a>
                <h1>Conecte-se. Treine. Suba de Nível.</h1>
                <p>Acompanhe suas corridas, conquiste patentes e compartilhe a sua evolução com a comunidade de atletas.</p>
            </div>
        </div>

        <div class="auth-form-wrapper">
            <div class="auth-card">

                <div class="auth-header">
                    <a href="index.php" class="brand-logo mobile-logo"><img src="img/trainly-icon.png" alt="" class="logo-img">Train<span>ly</span></a>
                    <h2>Boas-vindas ao Trainly</h2>
                    <p>Entre para registrar suas atividades e ver o feed dos seus amigos.</p>
                </div>

                <div class="auth-tabs" role="tablist">
                    <button class="tab-btn active" id="tabLogin" onclick="switchAuthTab('login')">Entrar</button>
                    <button class="tab-btn" id="tabRegister" onclick="switchAuthTab('register')">Criar Conta</button>
                </div>

                <!-- Login social ainda não está conectado a nenhum provedor real -->

                <form id="loginForm" class="auth-form">
                    <div class="input-group">
                        <label for="loginEmail">E-mail</label>
                        <input type="email" id="loginEmail" placeholder="seu@email.com" required>
                    </div>

                    <div class="input-group">
                        <div class="label-row">
                            <label for="loginPassword">Senha</label>
                            <button type="button" class="forgot-link" id="forgotOpen">Esqueceu?</button>
                        </div>
                        <input type="password" id="loginPassword" placeholder="••••••••" required>
                    </div>

                    <button type="submit" class="btn-primary btn-block">Entrar na minha conta</button>
                </form>

                <!-- Recuperar senha: manda um link por e-mail (main.js → initPasswordReset).
                     O link abre a nova-senha.php, onde a pessoa escolhe a senha nova. -->
                <form id="forgotForm" class="auth-form" style="display: none;" novalidate>
                    <div class="forgot-head">
                        <h3>Recuperar senha</h3>
                        <p>Digite o e-mail da sua conta. Vamos mandar um link para você criar uma senha nova.</p>
                    </div>
                    <div class="input-group">
                        <label for="forgotEmail">E-mail</label>
                        <input type="email" id="forgotEmail" placeholder="seu@email.com" autocomplete="email" required>
                    </div>
                    <p class="auth-notice" id="forgotMsg" role="status" hidden></p>
                    <button type="submit" class="btn-primary btn-block">Enviar link</button>
                    <button type="button" class="auth-back" id="forgotBack">Voltar para o login</button>
                </form>

                <form id="registerForm" class="auth-form" style="display: none;">
                    <div class="input-group">
                        <label for="regName">Nome Completo</label>
                        <input type="text" id="regName" placeholder="Ex: Miguel Bizerra" required>
                    </div>

                    <div class="input-group">
                        <label for="regEmail">E-mail</label>
                        <input type="email" id="regEmail" placeholder="seu@email.com" required>
                    </div>

                    <div class="input-group">
                        <label for="regPassword">Senha</label>
                        <input type="password" id="regPassword" placeholder="No mínimo 8 caracteres" minlength="8" required>
                    </div>

                    <button type="submit" class="btn-primary btn-block">Criar minha conta gratis</button>
                </form>

                <p class="terms-text">
                    Ao continuar, você concorda com os <a href="#">Termos de Serviço</a> e <a href="#">Política de Privacidade</a> do Trainly.
                </p>

            </div>
        </div>
    </div>

    <script>
        function switchAuthTab(tab) {
            const loginForm = document.getElementById('loginForm');
            const registerForm = document.getElementById('registerForm');
            const tabLogin = document.getElementById('tabLogin');
            const tabRegister = document.getElementById('tabRegister');

            document.getElementById('forgotForm').style.display = 'none';
            document.querySelector('.auth-tabs').style.display = '';
            if (tab === 'login') {
                loginForm.style.display = 'flex';
                registerForm.style.display = 'none';
                tabLogin.classList.add('active');
                tabRegister.classList.remove('active');
            } else {
                loginForm.style.display = 'none';
                registerForm.style.display = 'flex';
                tabRegister.classList.add('active');
                tabLogin.classList.remove('active');
            }
        }

        // Vindo do botão "Criar conta" da página de boas-vindas (login.php?cadastro)
        if (new URLSearchParams(location.search).has('cadastro')) {
            switchAuthTab('register');
        }
    </script>
    <!-- O envio dos formulários (login/cadastro) agora é tratado pelo main.js,
         que chama a API real e guarda o token de sessão. -->
    <?php include __DIR__ . '/includes/data-scripts.php'; ?>
    <script src="js/main.js"></script>
</body>
</html>