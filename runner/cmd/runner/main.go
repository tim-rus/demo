package main

import (
	"context"
	"log/slog"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/nats-io/nats.go"

	"runner/internal/config"
)

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stderr, nil)))

	cfg := config.Load()

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	if err := run(ctx, cfg); err != nil {
		slog.Error("app failed", "error", err)
		os.Exit(1)
	}
	slog.Info("app exited")
}

func run(ctx context.Context, cfg config.Config) error {
	nc, err := nats.Connect(cfg.NatsURL, nats.MaxReconnects(-1), nats.ReconnectWait(2*time.Second))
	if err != nil {
		slog.Error("nats connect failed", "url", cfg.NatsURL, "error", err)
		return err
	}
	defer nc.Close()
	slog.Info("nats connected", "url", cfg.NatsURL)

	<-ctx.Done()
	return nil
}
