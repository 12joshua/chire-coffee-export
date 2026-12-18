<?php
// Public: photos added through the admin + built-in photos the admin removed.
define('CHIRE_API', 1);
require __DIR__ . '/_lib.php';

method_is('GET');
try {
  send(200, with_gallery(), ['Cache-Control' => 'public, max-age=60']);
} catch (Throwable $e) {
  send(200, ['uploads' => [], 'hidden' => []]);
}
