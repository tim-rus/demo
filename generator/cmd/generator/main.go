package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

type Config struct {
	BenchAPIHost string
	BenchAPIPort string
}

func configFromEnv() (Config, error) {
	cfg := Config{
		BenchAPIHost: os.Getenv("BENCH_API_HOST"),
		BenchAPIPort: os.Getenv("BENCH_API_PORT"),
	}
	if cfg.BenchAPIHost == "" || cfg.BenchAPIPort == "" {
		return Config{}, errors.New("BENCH_API_HOST and BENCH_API_PORT must be set")
	}
	return cfg, nil
}

func (c Config) benchURL() string {
	return "http://" + net.JoinHostPort(c.BenchAPIHost, c.BenchAPIPort)
}

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stderr, nil)))

	cfg, err := configFromEnv()
	if err != nil {
		slog.Error("config invalid", "error", err)
		os.Exit(1)
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	if err := run(ctx, cfg); err != nil {
		slog.Error("app failed", "error", err)
		os.Exit(1)
	}

	slog.Info("app exited")
}

func run(ctx context.Context, cfg Config) error {
	slog.Info("app running", "bench_api", cfg.benchURL())

	client := &http.Client{Timeout: 5 * time.Second}
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			return nil
		case <-ticker.C:
			if err := pingBench(ctx, client, cfg.benchURL()); err != nil {
				slog.Error("bench request failed", "error", err)
			}
		}
	}
}

func pingBench(ctx context.Context, client *http.Client, url string) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return fmt.Errorf("build request: %w", err)
	}

	resp, err := client.Do(req)
	if err != nil {
		return fmt.Errorf("send request: %w", err)
	}
	defer resp.Body.Close()

	slog.Info("bench pinged", "url", url, "status", resp.StatusCode)
	return nil
}
