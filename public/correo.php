<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
  http_response_code(405);
  echo '{"ok":false}';
  exit;
}

$datos = json_decode(file_get_contents('php://input') ?: '', true);
$llave = 'c772524790981f2f27180c6513f488fc3db7e097f1719e70';
if (!is_array($datos) || !hash_equals($llave, (string) ($datos['llave'] ?? ''))) {
  http_response_code(403);
  echo '{"ok":false}';
  exit;
}

$para = trim((string) ($datos['para'] ?? ''));
$asunto = str_replace(["\r", "\n"], '', (string) ($datos['asunto'] ?? ''));
$cuerpo = str_replace(["\r\n", "\r"], "\n", (string) ($datos['cuerpo'] ?? ''));
if (!filter_var($para, FILTER_VALIDATE_EMAIL) || $asunto === '' || $cuerpo === '' || strlen($cuerpo) > 8000) {
  http_response_code(400);
  echo '{"ok":false}';
  exit;
}

$ok = enviar_hostinger($para, $asunto, $cuerpo);
echo $ok ? '{"ok":true}' : '{"ok":false}';

function enviar_hostinger(string $para, string $asunto, string $cuerpo): bool
{
  $fp = @stream_socket_client('ssl://smtp.hostinger.com:465', $errno, $errstr, 20);
  if (!$fp) return false;
  stream_set_timeout($fp, 20);
  try {
    smtp_espera($fp, 220);
    smtp_manda($fp, 'EHLO c2-me.com', 250);
    smtp_manda($fp, 'AUTH LOGIN', 334);
    smtp_manda($fp, base64_encode('info@bybenjaminromero.com'), 334);
    smtp_manda($fp, base64_encode('Eris$$22'), 235);
    smtp_manda($fp, 'MAIL FROM:<info@bybenjaminromero.com>', 250);
    smtp_manda($fp, 'RCPT TO:<' . $para . '>', 250);
    smtp_manda($fp, 'DATA', 354);
    $mensaje = carta($para, $asunto, $cuerpo);
    fwrite($fp, $mensaje . "\r\n.\r\n");
    smtp_espera($fp, 250);
    smtp_manda($fp, 'QUIT', 221);
    fclose($fp);
    return true;
  } catch (Throwable $e) {
    fclose($fp);
    return false;
  }
}

function carta(string $para, string $asunto, string $cuerpo): string
{
  $lineas = explode("\n", $cuerpo);
  $texto = '';
  foreach ($lineas as $linea) {
    if (str_starts_with($linea, '.')) $linea = '.' . $linea;
    $texto .= $linea . "\r\n";
  }
  $id = bin2hex(random_bytes(12)) . '@bybenjaminromero.com';
  $fecha = gmdate('D, d M Y H:i:s') . ' +0000';
  $titulo = '=?UTF-8?B?' . base64_encode($asunto) . '?=';
  return implode("\r\n", [
    'From: C-2Me <info@bybenjaminromero.com>',
    'To: ' . $para,
    'Reply-To: C-2Me <info@bybenjaminromero.com>',
    'Subject: ' . $titulo,
    'Date: ' . $fecha,
    'Message-ID: <' . $id . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    rtrim($texto, "\r\n"),
  ]);
}

function smtp_manda($fp, string $comando, int $espera): void
{
  fwrite($fp, $comando . "\r\n");
  smtp_espera($fp, $espera);
}

function smtp_espera($fp, int $espera): void
{
  $codigo = 0;
  do {
    $linea = fgets($fp, 515);
    if ($linea === false) throw new RuntimeException('smtp');
    $codigo = (int) substr($linea, 0, 3);
    $sigue = isset($linea[3]) && $linea[3] === '-';
  } while ($sigue);
  if ($codigo !== $espera) throw new RuntimeException('smtp');
}
