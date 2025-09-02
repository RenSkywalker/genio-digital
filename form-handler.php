<?php
// form-handler.php

// Ativa exibição de erros para depuração (remova em produção)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Requer o autoload do PHPMailer (assumindo que você instalou via Composer)
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php'; // caminho para autoload.php do Composer

// Lê o corpo da requisição (JSON)
$input = file_get_contents('php://input');
$data = json_decode($input, true);

header('Content-Type: application/json');

// Validação simples dos dados
if (
    empty($data['nome']) || empty($data['cpf']) || empty($data['telefone']) ||
    empty($data['email']) || empty($data['plano']) || empty($data['pagamento'])
) {
    http_response_code(400);
    echo json_encode(['erro' => 'Dados inválidos.']);
    exit;
}

// Dados recebidos
$nome = htmlspecialchars($data['nome']);
$cpf = htmlspecialchars($data['cpf']);
$telefone = htmlspecialchars($data['telefone']);
$email = htmlspecialchars($data['email']);
$plano = htmlspecialchars($data['plano']);
$pagamento = htmlspecialchars($data['pagamento']);

// Você pode receber dados do cartão se pagamento for cartão
$numeroCartao = $data['numeroCartao'] ?? null;
$validade = $data['validade'] ?? null;
$cvv = $data['cvv'] ?? null;

$mail = new PHPMailer(true);

try {
    // Configurações SMTP do Gmail
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;
    $mail->Username = 'marketingdigital2009rendaextra@gmail.com';        // Seu e-mail Gmail
    $mail->Password = 'xpogtkmewbndlhdx';               // Senha App do Gmail (não sua senha normal)
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;

    // Remetente e destinatário
    $mail->setFrom('marketingdigital2009rendaextra@gmail.com', 'Genio Digital');
    $mail->addAddress('marcosandrealvesferreira49@gmail.com'); // seu e-mail que recebe as mensagens

    // Conteúdo do e-mail
    $mail->isHTML(true);
    $mail->Subject = "Novo pagamento - $nome";
    
    $corpo = "
    <h2>Detalhes do pagamento</h2>
    <p><strong>Nome:</strong> {$nome}</p>
    <p><strong>CPF:</strong> {$cpf}</p>
    <p><strong>Telefone:</strong> {$telefone}</p>
    <p><strong>E-mail:</strong> {$email}</p>
    <p><strong>Plano:</strong> {$plano}</p>
    <p><strong>Forma de pagamento:</strong> {$pagamento}</p>";

    if ($pagamento === 'Cartão de Débito') {
        $corpo .= "
        <p><strong>Número do cartão:</strong> {$numeroCartao}</p>
        <p><strong>Validade:</strong> {$validade}</p>
        <p><strong>CVV:</strong> {$cvv}</p>";
    }

    $mail->Body = $corpo;

    $mail->send();

    http_response_code(200);
    echo json_encode(['sucesso' => 'E-mail enviado com sucesso!']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['erro' => "Erro ao enviar o e-mail: {$mail->ErrorInfo}"]);
}