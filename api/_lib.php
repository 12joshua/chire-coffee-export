<?php
// Shared helpers for the gallery API (Gojo / cPanel hosting).
// Private settings live OUTSIDE public_html: ~/chire-config.php  (user, pass, secret)
// Gallery list lives OUTSIDE public_html:    ~/chire-data/gallery.json
// Uploaded photos are public files:          public_html/uploads/gallery/<id>/lg.webp|sm.webp

if (!defined('CHIRE_API')) { http_response_code(404); exit; }

const COOKIE = 'chire_admin';
const SESSION_SEC = 8 * 60 * 60; // 8 hours
const CATS = ['harvest', 'process'];

function home_dir() { return dirname(__DIR__, 2); }          // /home/<user>
function web_root() { return dirname(__DIR__); }             // /home/<user>/public_html
function data_file() { return home_dir() . '/chire-data/gallery.json'; }
function upload_dir() { return web_root() . '/uploads/gallery'; }

function config() {
  static $c = null;
  if ($c === null) {
    $f = home_dir() . '/chire-config.php';
    $c = is_file($f) ? include $f : [];
    if (!is_array($c)) $c = [];
  }
  return $c;
}

function secret() {
  $s = (string)(config()['secret'] ?? '');
  if (strlen($s) < 16) send(500, ['error' => 'Admin login is not configured on the server.']);
  return $s;
}

function b64url($bin) { return rtrim(strtr(base64_encode($bin), '+/', '-_'), '='); }
function sign($v) { return b64url(hash_hmac('sha256', $v, secret(), true)); }
function safe_equal($a, $b) { return hash_equals(hash('sha256', (string)$a), hash('sha256', (string)$b)); }

function make_session() {
  $exp = (string)((time() + SESSION_SEC) * 1000);
  return $exp . '.' . sign('admin.' . $exp);
}

function is_authed() {
  $v = (string)($_COOKIE[COOKIE] ?? '');
  $p = explode('.', $v, 2);
  if (count($p) !== 2 || !preg_match('/^\d+$/', $p[0]) || (int)$p[0] < time() * 1000) return false;
  return hash_equals(sign('admin.' . $p[0]), $p[1]);
}

function set_session_cookie($value, $maxAge) {
  setcookie(COOKIE, $value, [
    'expires' => $maxAge > 0 ? time() + $maxAge : time() - 3600,
    'path' => '/api', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict',
  ]);
}

function send($status, $data, $headers = null) {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  header('X-Robots-Tag: noindex');
  foreach ($headers ?? ['Cache-Control' => 'no-store'] as $k => $v) header("$k: $v");
  echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit;
}

function method_is($m) { if ($_SERVER['REQUEST_METHOD'] !== $m) send(405, ['error' => 'Method not allowed']); }

function json_body() {
  $b = json_decode(file_get_contents('php://input'), true);
  return is_array($b) ? $b : [];
}

// Read (and optionally change) the gallery list under an exclusive lock.
function with_gallery($fn = null) {
  $f = data_file();
  if (!is_dir(dirname($f))) @mkdir(dirname($f), 0700, true);
  $h = fopen($f, 'c+');
  if (!$h) throw new Exception('Storage is not available');
  flock($h, $fn ? LOCK_EX : LOCK_SH);
  $raw = stream_get_contents($h);
  $g = json_decode($raw ?: '', true);
  if (!is_array($g)) $g = [];
  $g += ['uploads' => [], 'hidden' => []];
  $out = $g;
  if ($fn) {
    $out = $fn($g);
    ftruncate($h, 0); rewind($h);
    fwrite($h, json_encode($out, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
    fflush($h);
  }
  flock($h, LOCK_UN); fclose($h);
  return ['uploads' => array_values($out['uploads']), 'hidden' => array_values($out['hidden'])];
}
