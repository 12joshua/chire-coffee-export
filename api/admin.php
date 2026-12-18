<?php
// Admin-only gallery actions. Requires the signed session cookie from /api/login.
define('CHIRE_API', 1);
require __DIR__ . '/_lib.php';

const MAX_BYTES = 3355443; // 3.2 MB

function decode_image($b64, $label) {
  if (!is_string($b64) || $b64 === '') throw new Exception("Missing $label image");
  $buf = base64_decode($b64, true);
  if ($buf === false || $buf === '' || strlen($buf) > MAX_BYTES) throw new Exception("The $label image is too large");
  $isWebp = substr($buf, 0, 4) === 'RIFF' && substr($buf, 8, 4) === 'WEBP';
  $isJpeg = substr($buf, 0, 3) === "\xFF\xD8\xFF";
  if (!$isWebp && !$isJpeg) throw new Exception('Only WebP or JPEG images are accepted');
  return [$buf, $isWebp ? 'webp' : 'jpg'];
}

function check_key($key) {
  $key = (string)$key;
  if (!preg_match('#^assets/[A-Za-z0-9/_.-]{3,200}$#', $key) || strpos($key, '..') !== false) throw new Exception('Invalid photo key');
  return $key;
}

function rm_dir($d) {
  if (!is_dir($d)) return;
  foreach (glob($d . '/*') ?: [] as $f) @unlink($f);
  @rmdir($d);
}

function upload($b) {
  $cat = in_array($b['cat'] ?? '', CATS, true) ? $b['cat'] : 'process';
  $cap = mb_substr(trim(preg_replace('/[\x00-\x1f<>]/u', '', (string)($b['cap'] ?? ''))), 0, 80);
  $w = (int)round((float)($b['w'] ?? 0)); $h = (int)round((float)($b['h'] ?? 0));
  if (!($w > 0 && $w <= 6000 && $h > 0 && $h <= 6000)) throw new Exception('Invalid image size');
  [$lg, $lgExt] = decode_image($b['lg'] ?? '', 'large');
  [$sm, $smExt] = decode_image($b['sm'] ?? '', 'small');
  $id = str_pad(base_convert((string)(int)(microtime(true) * 1000), 10, 36), 9, '0', STR_PAD_LEFT) . bin2hex(random_bytes(3));
  $dir = upload_dir() . '/' . $id;
  if (!@mkdir($dir, 0755, true)) throw new Exception('Could not save the photo');
  if (file_put_contents("$dir/sm.$smExt", $sm) === false || file_put_contents("$dir/lg.$lgExt", $lg) === false) {
    rm_dir($dir); throw new Exception('Could not save the photo');
  }
  $item = ['id' => $id, 'cat' => $cat, 'w' => $w, 'h' => $h, 'cap' => $cap, 'at' => gmdate('c'),
           'lg' => "/uploads/gallery/$id/lg.$lgExt", 'sm' => "/uploads/gallery/$id/sm.$smExt"];
  with_gallery(function ($g) use ($item) { array_unshift($g['uploads'], $item); return $g; });
  return $id;
}

if (!is_authed()) send(401, ['error' => 'Not signed in']);
try {
  if ($_SERVER['REQUEST_METHOD'] === 'GET') send(200, with_gallery());
  method_is('POST');
  if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') === false) send(415, ['error' => 'JSON required']);
  $b = json_body();
  switch ($b['action'] ?? '') {
    case 'upload':
      send(200, ['ok' => true, 'id' => upload($b)]);
    case 'delete':
      $id = (string)($b['id'] ?? '');
      if (!preg_match('/^[a-z0-9]{6,40}$/', $id)) throw new Exception('Invalid id');
      with_gallery(function ($g) use ($id) {
        $g['uploads'] = array_values(array_filter($g['uploads'], function ($u) use ($id) { return ($u['id'] ?? '') !== $id; }));
        return $g;
      });
      rm_dir(upload_dir() . '/' . $id);
      send(200, ['ok' => true]);
    case 'hide':
      $key = check_key($b['key'] ?? '');
      with_gallery(function ($g) use ($key) { if (!in_array($key, $g['hidden'], true)) $g['hidden'][] = $key; return $g; });
      send(200, ['ok' => true]);
    case 'restore':
      $key = check_key($b['key'] ?? '');
      with_gallery(function ($g) use ($key) { $g['hidden'] = array_values(array_diff($g['hidden'], [$key])); return $g; });
      send(200, ['ok' => true]);
    default:
      send(400, ['error' => 'Unknown action']);
  }
} catch (Throwable $e) {
  send(400, ['error' => $e->getMessage() ?: 'Request failed']);
}
