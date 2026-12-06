package main

import (
	"context"
	"log/slog"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/nats-io/nats.go"

	"generator/internal/config"
)

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stderr, nil)))

	cfg, err := config.Load()
	if err != nil {
		slog.Error("config load failed", "error", err)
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

func run(ctx context.Context, cfg config.Config) error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	nc, err := nats.Connect(cfg.NatsURL, nats.ReconnectWait(2*time.Second), nats.MaxReconnects(-1))
	if err != nil {
		slog.Error("nats connect failed", "url", cfg.NatsURL, "error", err)
		return err
	}
	defer nc.Close()
	slog.Info("nats connected", "url", cfg.NatsURL)

	ticker := time.NewTicker(1 * time.Second)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return nil
		case <-ticker.C:
			if err := nc.Publish("queue.message", []byte("generator")); err != nil {
				slog.Error("nats publish failed", "subject", "queue.message", "error", err)
			}
		}
	}
}
