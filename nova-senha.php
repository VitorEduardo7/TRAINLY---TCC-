<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Trainly - Criar nova senha</title>
    <link rel="stylesheet" href="css/global.css">
    <link rel="stylesheet" href="css/login.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <script>
        // O link do e-mail chega com os dados no endereço (#access_token=...&type=recovery
        // ou #error=...). A biblioteca do Supabase apaga isso ao ler, então guardamos antes.
        window.__trainlyRecovery = { hash: location.hash, search: location.search };
    </script>
</head>
<body>

    <div class="auth-container">
        <div class="auth-hero">
            <div class="hero-overlay"></div>
            <div class="hero-content">
                <a href="index.php" class="brand-logo dark"><img src="img/trainly-icon.png" alt="" class="auth-logo-img">Train<span>ly</span></a>
                <h1>Bora voltar a treinar.</h1>
                <p>Crie uma senha nova e continue de onde parou: suas atividades, patente e sequência estão te esperando.</p>
            </div>
        </div>

        <div class="auth-form-wrapper">
            <div class="auth-card">
                <div class="auth-header">
                    <a href="index.php" class="brand-logo mobile-logo"><img src="img/trainly-icon.png" alt="" class="logo-img">Train<span>ly</span></a>
                    <h2>Criar nova senha</h2>
                    <p id="resetIntro">Verificando o link...</p>
                </div>

                <!-- Link válido: escolher a senha nova -->
                <form id="resetForm" class="auth-form" hidden novalidate>
                    <div class="input-group">
                        <label for="resetPassword">Nova senha</label>
                        <input type="password" id="resetPassword" placeholder="No mínimo 8 caracteres" minlength="8" autocomplete="new-password" required>
                    </div>
                    <div class="input-group">
                        <label for="resetConfirm">Repita a nova senha</label>
                        <input type="password" id="resetConfirm" placeholder="Digite de novo" minlength="8" autocomplete="new-password" required>
                    </div>
                    <label class="show-pass"><input type="checkbox" id="resetShow"> Mostrar senha</label>
                    <p class="auth-notice" id="resetMsg" role="status" hidden></p>
                    <button type="submit" class="btn-primary btn-block">Salvar nova senha</button>
                </form>

                <!-- Link vencido/inválido, ou senha trocada com sucesso -->
                <div id="resetDone" class="auth-result" hidden>
                    <p class="auth-notice" id="resetDoneMsg" role="status"></p>
                    <a class="btn-primary btn-block" id="resetDoneBtn" href="login.php">Ir para o login</a>
                </div>
            </div>
        </div>
    </div>

    <?php include __DIR__ . '/includes/data-scripts.php'; ?>
    <script src="js/main.js"></script>
</body>
</html>