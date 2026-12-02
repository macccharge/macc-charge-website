#!/usr/bin/perl
use strict;
use warnings;
use IO::Socket::INET;

$SIG{PIPE} = 'IGNORE';

my $port = 8080;
my $server = IO::Socket::INET->new(
    LocalPort => $port,
    Type      => SOCK_STREAM,
    Reuse     => 1,
    Listen    => 10
) or die "Cannot bind to port $port: $!\n";

print "MACC CHARGE Server running on http://localhost:$port\n";

my %mimes = (
    'html' => 'text/html; charset=utf-8',
    'css'  => 'text/css; charset=utf-8',
    'js'   => 'application/javascript; charset=utf-8',
    'svg'  => 'image/svg+xml',
    'png'  => 'image/png',
    'jpg'  => 'image/jpeg',
    'jpeg' => 'image/jpeg',
    'webp' => 'image/webp',
    'ico'  => 'image/x-icon',
);

while (my $client = $server->accept()) {
    my $req = <$client>;
    next unless defined $req;
    
    if ($req =~ m{GET\s+([^\s?]+)}) {
        my $path = $1;
        $path = '/index.html' if $path eq '/';
        $path =~ s{^/}{}; # remove leading slash
        $path =~ s{\.\.}{}g; # prevent directory traversal
        
        if (-f $path) {
            my ($ext) = $path =~ m{\.([^.]+)$};
            my $mime = $mimes{lc($ext // '')} || 'application/octet-stream';
            my $size = -s $path;
            
            print $client "HTTP/1.1 200 OK\r\n";
            print $client "Content-Type: $mime\r\n";
            print $client "Content-Length: $size\r\n";
            print $client "Access-Control-Allow-Origin: *\r\n";
            print $client "Connection: close\r\n\r\n";
            
            if (open my $fh, '<:raw', $path) {
                my $buffer;
                while (read($fh, $buffer, 8192)) {
                    print $client $buffer;
                }
                close $fh;
            }
        } else {
            print $client "HTTP/1.1 404 Not Found\r\n";
            print $client "Content-Type: text/plain\r\n";
            print $client "Connection: close\r\n\r\n";
            print $client "404 Not Found: $path\n";
        }
    }
    close $client;
}
