<?php

$port = 8000;
$host = '127.0.0.1';

echo "===================================================================\n";
echo " Starting Shikhi Dokkho Interactive Learning Platform\n";
echo " Server running at: http://{$host}:{$port}\n";
echo " Press Ctrl+C to stop the server\n";
echo "===================================================================\n";

$command = sprintf('C:\php8.2\php.exe -S %s:%d', $host, $port);
system($command);
?>

