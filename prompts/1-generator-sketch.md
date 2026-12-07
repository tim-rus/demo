add env vars to .env.example BENCH_API_HOST / BENCH_API_PORT for testbench's api addr  

in ./generator add Config struct and put bench addr env vars values in it  

in ./generator create ticker, that sends GET requests to bench api every second (read env vars)
