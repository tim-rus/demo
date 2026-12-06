package main

import (
	"context"
	"encoding/json"
	"log/slog"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/nats-io/nats.go"
)

const natsURL = "nats://localhost:4222"

type queueMsg struct {
	ServiceName string `json:"service_name"`
	TimestampMs int64  `json:"timestamp_ms"`
}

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
	url := os.Getenv("NATS_URL")
	if url == "" {
		url = natsURL
	}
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
			payload, err := json.Marshal(queueMsg{ServiceName: "generator", TimestampMs: time.Now().UnixMilli()})
			if err != nil {
				slog.Error("marshal queue message failed", "error", err)
				continue
			}
			if err := nc.Publish("queue.message", payload); err != nil {
				slog.Error("nats publish failed", "subject", "queue.message", "error", err)
			}
		}
	}
}
