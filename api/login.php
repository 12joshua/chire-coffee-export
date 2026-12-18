<?php
define('CHIRE_API', 1);
require __DIR__ . '/_lib.php';

method_is('POST');
$c = config();
if (empty($c['user']) || empty($c['pass'])) send(500, ['error' => 'Admin login is not configured on the server.']);
$b = json_body();
$okUser = safe_equal((string)($b['user'] ?? ''), $c['user']);
$okPass = safe_equal((string)($b['pass'] ?? ''), $c['pass']);
if (!($okUser && $okPass)) {
  usleep(900000); // slow down guessing
  send(401, ['error' => 'Wrong username or password.']);
}
set_session_cookie(make_session(), SESSION_SEC);
send(200, ['ok' => true]);
