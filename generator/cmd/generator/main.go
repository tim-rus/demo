package main

import (
	"context"
	"fmt"
	"log/slog"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"github.com/nats-io/nats.go"
)

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stderr, nil)))

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	if err := run(ctx); err != nil {
		slog.Error("app failed", "error", err)
		os.Exit(1)
	}
	slog.Info("app exited")
}

func run(ctx context.Context) error {
	host := os.Getenv("NATS_HOST")
	if host == "" {
		host = "localhost"
	}
	portStr := os.Getenv("NATS_PORT")
	port := 4222
	if portStr != "" {
		if p, err := strconv.Atoi(portStr); err == nil {
			port = p
		}
	}
	url := fmt.Sprintf("nats://%s:%d", host, port)
	nc, err := nats.Connect(url, nats.ReconnectWait(2*time.Second), nats.MaxReconnects(-1))
	if err != nil {
		slog.Error("nats connect failed", "url", url, "error", err)
		return err
	}
	defer nc.Close()
	slog.Info("nats connected", "url", url)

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
