<?php
define('CHIRE_API', 1);
require __DIR__ . '/_lib.php';

method_is('POST');
set_session_cookie('', 0);
send(200, ['ok' => true]);
