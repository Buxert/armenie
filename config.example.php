<?php
declare(strict_types=1);

return [
    'database' => [
        'host' => 'localhost',
        'name' => 'YOUR_DATABASE_NAME',
        'user' => 'YOUR_DATABASE_USER',
        'password' => 'YOUR_DATABASE_PASSWORD',
    ],
    // Generate a hash with: php -r 'echo password_hash(trim(fgets(STDIN)), PASSWORD_DEFAULT), PHP_EOL;'
    'users' => [
        'Joeri' => '$2y$12$gdNyb4ypS3Heic4SVupvOeyo8NSD5gn99Tu7CtRfCldGfS.6tqalq',
        'Benoit' => '$2y$12$kqhbfIs4EBmWphN9uO4BA.5WMI.7vJrCDdhmFzoYuLxWFeTwYA.MK',
    ],
];
